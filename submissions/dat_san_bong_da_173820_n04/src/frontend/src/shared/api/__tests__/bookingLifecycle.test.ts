import type { InternalAxiosRequestConfig } from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { localMockAdapter, resetStaticDemoDatabase } from "../localMockAdapter";

function makeConfig(
  method: string,
  url: string,
  data?: unknown,
  token?: string,
  params?: Record<string, unknown>,
): InternalAxiosRequestConfig {
  const headers = new AxiosHeaders();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return {
    method,
    url,
    data,
    params,
    headers,
  } as InternalAxiosRequestConfig;
}

const normalizeSearchText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

async function loginAs(role: "PLAYER" | "ADMIN"): Promise<string> {
  const email = role === "PLAYER" ? "client@soccerbooker.vn" : "owner@soccerbooker.vn";
  const res = await localMockAdapter(
    makeConfig("POST", "/auth/login", {
      email,
      password: "Demo@123",
      role,
    }),
  );
  return res.data.token as string;
}

describe("Booking Lifecycle via localMockAdapter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-20T08:00:00.000Z"));
    window.localStorage.clear();
    resetStaticDemoDatabase();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("supports accent-insensitive venue search, district filtering, and 6-slot availability", async () => {
    const venuesRes = await localMockAdapter(makeConfig("GET", "/player/venues"));
    expect(venuesRes.status).toBe(200);
    const venues = venuesRes.data.content as Array<{
      id: number;
      name: string;
      address: string;
      district: string;
    }>;
    expect(venues).toHaveLength(10);

    // Accent-insensitive search (matching BookingPage client filter)
    const keyword = normalizeSearchText("my dinh");
    const byKeyword = venues.filter((v) =>
      normalizeSearchText(`${v.name} ${v.address}`).includes(keyword),
    );
    expect(byKeyword.length).toBeGreaterThanOrEqual(1);
    expect(byKeyword[0].name).toContain("Mỹ Đình");

    // District filter
    const districtFilter = normalizeSearchText("Cầu Giấy");
    const byDistrict = venues.filter(
      (v) => normalizeSearchText(v.district) === districtFilter,
    );
    expect(byDistrict).toHaveLength(2);
    expect(byDistrict.map((v) => v.name)).toEqual(
      expect.arrayContaining(["Sân Bóng Thành Phát", "Sân Bóng Đông Đô"]),
    );

    // Availability 6 slots for venue 1
    const availRes = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-22",
      }),
    );
    expect(availRes.status).toBe(200);
    expect(availRes.data.pitches).toHaveLength(2);
    for (const pitch of availRes.data.pitches) {
      expect(pitch.slots).toHaveLength(6);
      expect(
        pitch.slots.every((s: { status: string }) => s.status === "AVAILABLE"),
      ).toBe(true);
    }
  });

  it("creates 4h hold booking, blocks duplicate slot with 409, and auto-expires after 4h to free slot", async () => {
    vi.useFakeTimers();
    const baseTime = new Date("2026-12-20T08:00:00.000Z");
    vi.setSystemTime(baseTime);

    const clientToken = await loginAs("PLAYER");

    const createRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 2, bookingDate: "2026-12-22", timeSlotId: 1 },
        clientToken,
      ),
    );
    expect(createRes.status).toBe(201);
    expect(createRes.data.status).toBe("WAITING_FOR_DEPOSIT");
    expect(createRes.data.totalPrice).toBe(250000);
    expect(createRes.data.depositAmount).toBe(200000);
    expect(new Date(createRes.data.expiresAt).getTime()).toBe(
      baseTime.getTime() + 4 * 3600 * 1000,
    );

    // Slot is now PENDING in availability
    const availHold = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-22",
      }),
    );
    const pitch2Hold = availHold.data.pitches.find(
      (p: { pitchId: number }) => p.pitchId === 2,
    );
    expect(pitch2Hold.slots[0].status).toBe("PENDING");

    // Duplicate booking on same slot -> 409
    try {
      await localMockAdapter(
        makeConfig(
          "POST",
          "/player/bookings",
          { pitchId: 2, bookingDate: "2026-12-22", timeSlotId: 1 },
          clientToken,
        ),
      );
      expect.unreachable("Should have rejected duplicate booking");
    } catch (err) {
      const axiosErr = err as AxiosError;
      expect(axiosErr.response?.status).toBe(409);
    }

    // Advance past 4 hours -> EXPIRED and slot freed
    vi.setSystemTime(new Date(baseTime.getTime() + 4 * 3600 * 1000 + 60_000));

    const myBookings = await localMockAdapter(
      makeConfig("GET", "/player/bookings", undefined, clientToken),
    );
    const expiredBooking = myBookings.data.content.find(
      (b: { id: number }) => b.id === createRes.data.id,
    );
    expect(expiredBooking.status).toBe("EXPIRED");

    const availAfterExpire = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-22",
      }),
    );
    const pitch2After = availAfterExpire.data.pitches.find(
      (p: { pitchId: number }) => p.pitchId === 2,
    );
    expect(pitch2After.slots[0].status).toBe("AVAILABLE");

    // Re-booking the freed slot succeeds
    const rebookRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 2, bookingDate: "2026-12-22", timeSlotId: 1 },
        clientToken,
      ),
    );
    expect(rebookRes.status).toBe(201);
  });

  it("supports reschedule with conflict check and booking cancellation freeing slot", async () => {
    const clientToken = await loginAs("PLAYER");

    const b1 = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 2, bookingDate: "2026-12-23", timeSlotId: 1 },
        clientToken,
      ),
    );
    await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 2, bookingDate: "2026-12-23", timeSlotId: 2 },
        clientToken,
      ),
    );

    // Reschedule b1 into occupied slot 2 -> 409
    try {
      await localMockAdapter(
        makeConfig(
          "PATCH",
          `/player/bookings/${b1.data.id}/reschedule`,
          { bookingDate: "2026-12-23", timeSlotId: 2 },
          clientToken,
        ),
      );
      expect.unreachable("Should have rejected reschedule conflict");
    } catch (err) {
      expect((err as AxiosError).response?.status).toBe(409);
    }

    // Reschedule b1 into free slot 3 -> 200
    const reschedOk = await localMockAdapter(
      makeConfig(
        "PATCH",
        `/player/bookings/${b1.data.id}/reschedule`,
        { bookingDate: "2026-12-23", timeSlotId: 3 },
        clientToken,
      ),
    );
    expect(reschedOk.status).toBe(200);
    expect(reschedOk.data.startTime).toBe("16:00");
    expect(reschedOk.data.totalPrice).toBe(400000);

    // Old slot 1 is now AVAILABLE, new slot 3 is PENDING
    const availAfterResched = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-23",
      }),
    );
    const p2 = availAfterResched.data.pitches.find(
      (p: { pitchId: number }) => p.pitchId === 2,
    );
    expect(p2.slots[0].status).toBe("AVAILABLE");
    expect(p2.slots[2].status).toBe("PENDING");

    // Cancel b1 -> CANCELLED and slot 3 freed
    const cancelRes = await localMockAdapter(
      makeConfig("PATCH", `/player/bookings/${b1.data.id}/cancel`, undefined, clientToken),
    );
    expect(cancelRes.status).toBe(200);

    const myBookings = await localMockAdapter(
      makeConfig("GET", "/player/bookings", undefined, clientToken),
    );
    const cancelled = myBookings.data.content.find(
      (b: { id: number }) => b.id === b1.data.id,
    );
    expect(cancelled.status).toBe("CANCELLED");

    const availAfterCancel = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-23",
      }),
    );
    const p2AfterCancel = availAfterCancel.data.pitches.find(
      (p: { pitchId: number }) => p.pitchId === 2,
    );
    expect(p2AfterCancel.slots[2].status).toBe("AVAILABLE");
  });

  it("runs deposit report -> owner confirm -> settle invoice -> stats, activityLogs, notifications & reject flow", async () => {
    const clientToken = await loginAs("PLAYER");
    const ownerToken = await loginAs("ADMIN");

    const statsBefore = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/stats", undefined, ownerToken),
    );
    const initialRevenue = statsBefore.data.totalRevenue as number;
    const initialCanceled = statsBefore.data.canceledBookings as number;

    // 1. Create booking & report deposit
    const booking = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 1, bookingDate: "2026-12-24", timeSlotId: 4 },
        clientToken,
      ),
    );
    const bookingId = booking.data.id as number;
    const bookingPrice = booking.data.totalPrice as number;

    const reportRes = await localMockAdapter(
      makeConfig(
        "POST",
        `/bookings/${bookingId}/deposit-reports`,
        { reportedAmount: booking.data.depositAmount, clientMessage: "CK VCB" },
        clientToken,
      ),
    );
    expect(reportRes.status).toBe(201);

    // Owner receives DEPOSIT_REPORTED notification
    const ownerNotifs = await localMockAdapter(
      makeConfig("GET", "/notifications", undefined, ownerToken),
    );
    expect(
      ownerNotifs.data.content.some(
        (n: { type: string; targetId: string }) =>
          n.type === "DEPOSIT_REPORTED" && n.targetId === String(bookingId),
      ),
    ).toBe(true);

    // 2. Owner confirms deposit -> CONFIRMED
    await localMockAdapter(
      makeConfig(
        "PATCH",
        `/admin/bookings/${bookingId}/status`,
        { status: "BOOKED", adminNote: "Đã nhận cọc" },
        ownerToken,
      ),
    );

    // Client receives DEPOSIT_CONFIRMED notification
    const clientNotifs = await localMockAdapter(
      makeConfig("GET", "/notifications", undefined, clientToken),
    );
    expect(
      clientNotifs.data.content.some(
        (n: { type: string; targetType: string; targetId: string }) =>
          n.type === "DEPOSIT_CONFIRMED" &&
          n.targetType === "BOOKING" &&
          n.targetId === String(bookingId),
      ),
    ).toBe(true);

    // 3. Owner settles invoice with add-on service (serviceId 1 = 30,000đ x 2 = 60,000đ) -> COMPLETED
    const settleRes = await localMockAdapter(
      makeConfig(
        "POST",
        `/admin/bookings/${bookingId}/settle`,
        {
          services: [{ serviceId: 1, quantity: 2 }],
          paymentMethod: "CASH",
          adminNote: "Đã thanh toán đủ",
        },
        ownerToken,
      ),
    );
    expect(settleRes.status).toBe(200);
    expect(settleRes.data.status).toBe("COMPLETED");
    expect(settleRes.data.totalPrice).toBe(bookingPrice + 60000);

    // 4. Reject flow on a second booking
    const booking2 = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 1, bookingDate: "2026-12-24", timeSlotId: 5 },
        clientToken,
      ),
    );
    await localMockAdapter(
      makeConfig(
        "PATCH",
        `/admin/bookings/${booking2.data.id}/status`,
        { status: "REJECTED", adminNote: "Không thấy tiền cọc" },
        ownerToken,
      ),
    );
    const adminBookings = await localMockAdapter(
      makeConfig("GET", "/admin/bookings", undefined, ownerToken),
    );
    const rejectedBooking = adminBookings.data.content.find(
      (b: { id: number }) => b.id === booking2.data.id,
    );
    expect(rejectedBooking.status).toBe("REJECTED");
    expect(rejectedBooking.depositReportStatus).toBe("REJECTED");

    // 5. Verify dashboard stats & activity logs
    const statsAfter = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/stats", undefined, ownerToken),
    );
    expect(statsAfter.data.totalRevenue).toBe(initialRevenue + bookingPrice + 60000);
    expect(statsAfter.data.canceledBookings).toBe(initialCanceled + 1);

    const logsRes = await localMockAdapter(
      makeConfig("GET", "/admin/activity-logs", undefined, ownerToken, { size: 20, page: 0 }),
    );
    const actions = (logsRes.data.content as Array<{ actionType: string; targetId: string }>).map(
      (l) => `${l.actionType}:${l.targetId}`,
    );
    expect(actions).toContain(`CREATE_BOOKING:${bookingId}`);
    expect(actions).toContain(`REPORT_DEPOSIT:${bookingId}`);
    expect(actions).toContain(`STATUS_CONFIRMED:${bookingId}`);
    expect(actions).toContain(`SETTLE_BOOKING:${bookingId}`);
  });

  it("creates post-match review and pitch Q&A comment", async () => {
    const clientToken = await loginAs("PLAYER");

    // Booking 3 is seeded as COMPLETED on pitch 1
    const reviewRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/reviews",
        { bookingId: 3, rating: 5, content: "Cỏ rất êm, phục vụ nhiệt tình" },
        clientToken,
      ),
    );
    expect(reviewRes.status).toBe(201);
    expect(reviewRes.data.rating).toBe(5);

    const pitchReviews = await localMockAdapter(
      makeConfig("GET", "/pitches/1/reviews"),
    );
    expect(
      pitchReviews.data.data.some(
        (r: { comment: string }) => r.comment === "Cỏ rất êm, phục vụ nhiệt tình",
      ),
    ).toBe(true);

    // Q&A Comment on pitch 1
    const commentRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/comments",
        { targetType: "PITCH", targetId: 1, content: "Sân có cho thuê giày không ạ?" },
        clientToken,
      ),
    );
    expect(commentRes.status).toBe(201);

    const pitchComments = await localMockAdapter(
      makeConfig("GET", "/pitches/1/comments"),
    );
    expect(
      pitchComments.data.data.some(
        (c: { content: string }) => c.content === "Sân có cho thuê giày không ạ?",
      ),
    ).toBe(true);
  });

  it("tracks pre-booked services, deposit notes, settle add-ons, and separate revenue analytics", async () => {
    const clientToken = await loginAs("PLAYER");
    const ownerToken = await loginAs("ADMIN");

    // Pre-book pitch 1 (2026-12-24 slot 4 = 750,000đ) + serviceId 1 x2 (60,000đ)
    const bookingRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        {
          pitchId: 1,
          bookingDate: "2026-12-24",
          timeSlotId: 4,
          services: [{ serviceId: 1, quantity: 2 }],
        },
        clientToken,
      ),
    );
    expect(bookingRes.status).toBe(201);
    expect(bookingRes.data.pitchPrice).toBe(750000);
    expect(bookingRes.data.serviceTotal).toBe(60000);
    expect(bookingRes.data.totalPrice).toBe(810000);
    expect(bookingRes.data.addOns).toHaveLength(1);

    const bookingId = bookingRes.data.id as number;
    await localMockAdapter(
      makeConfig(
        "POST",
        `/bookings/${bookingId}/deposit-reports`,
        { reportedAmount: bookingRes.data.depositAmount, clientMessage: "TCB FT123456" },
        clientToken,
      ),
    );

    const listRes = await localMockAdapter(
      makeConfig("GET", "/admin/bookings", undefined, ownerToken),
    );
    const listed = listRes.data.content.find((b: { id: number }) => b.id === bookingId);
    expect(listed.depositNote).toBe("TCB FT123456");
    expect(listed.serviceTotal).toBe(60000);
    expect(listed.addOns[0].serviceName).toBe("Nước suối / Trà đá (Bình)");

    const detailRes = await localMockAdapter(
      makeConfig("GET", `/admin/bookings/${bookingId}`, undefined, ownerToken),
    );
    expect(detailRes.data.pitchPrice).toBe(750000);
    expect(detailRes.data.serviceTotal).toBe(60000);
    expect(detailRes.data.depositNote).toBe("TCB FT123456");
    expect(detailRes.data.addOns).toHaveLength(1);

    await localMockAdapter(
      makeConfig(
        "PATCH",
        `/admin/bookings/${bookingId}/status`,
        { status: "BOOKED", adminNote: "OK" },
        ownerToken,
      ),
    );

    const settleRes = await localMockAdapter(
      makeConfig(
        "POST",
        `/admin/bookings/${bookingId}/settle`,
        {
          services: [{ serviceId: 2, quantity: 1 }],
          paymentMethod: "CASH",
          adminNote: "Đã thanh toán",
        },
        ownerToken,
      ),
    );
    expect(settleRes.data.pitchPrice).toBe(750000);
    expect(settleRes.data.serviceTotal).toBe(110000);
    expect(settleRes.data.totalPrice).toBe(860000);
    expect(settleRes.data.addOns).toHaveLength(2);

    const statsRes = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/stats", undefined, ownerToken),
    );
    expect(statsRes.data.serviceRevenue).toBeGreaterThanOrEqual(110000);
    expect(statsRes.data.pitchRevenue + statsRes.data.serviceRevenue).toBe(
      statsRes.data.totalRevenue,
    );
    expect(statsRes.data.serviceBreakdown.length).toBeGreaterThanOrEqual(2);
    expect(
      statsRes.data.monthlyRevenue.some(
        (m: { month: string }) => m.month === "2026-12",
      ),
    ).toBe(true);
  });

  it("marks past Vietnam-time slots as PAST in availability and rejects POST /player/bookings on past slots with 400", async () => {
    vi.useFakeTimers();
    // 2026-12-22 10:00 Vietnam time (03:00Z)
    vi.setSystemTime(new Date("2026-12-22T03:00:00.000Z"));

    const availRes = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, {
        date: "2026-12-22",
      }),
    );
    const pitch1 = availRes.data.pitches.find((p: { pitchId: number }) => p.pitchId === 1);
    // Slots 1 (06:00) and 2 (07:30) are past; slot 3 (16:00) is still available
    expect(pitch1.slots[0].status).toBe("PAST");
    expect(pitch1.slots[1].status).toBe("PAST");
    expect(pitch1.slots[2].status).toBe("AVAILABLE");

    const clientToken = await loginAs("PLAYER");
    try {
      await localMockAdapter(
        makeConfig(
          "POST",
          "/player/bookings",
          { pitchId: 1, bookingDate: "2026-12-22", timeSlotId: 1 },
          clientToken,
        ),
      );
      expect.unreachable("Should reject booking on past time slot");
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      expect(axiosErr.response?.status).toBe(400);
      expect(axiosErr.response?.data?.message).toBe("Không thể đặt khung giờ đã qua");
    }
  });
});
