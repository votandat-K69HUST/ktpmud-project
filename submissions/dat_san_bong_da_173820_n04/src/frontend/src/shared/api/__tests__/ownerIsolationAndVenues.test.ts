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

async function login(email: string, role: "PLAYER" | "ADMIN"): Promise<string> {
  const res = await localMockAdapter(
    makeConfig("POST", "/auth/login", {
      email,
      password: "Demo@123",
      role,
    }),
  );
  return res.data.token as string;
}

async function expectHttpError(promise: Promise<unknown>, expectedStatus: number): Promise<void> {
  try {
    await promise;
    expect.unreachable(`Expected HTTP ${expectedStatus} error`);
  } catch (err) {
    const axiosErr = err as AxiosError;
    expect(axiosErr.response?.status).toBe(expectedStatus);
  }
}

describe("Owner Isolation, FormData Blob Venues, Client 2 & Slot Blocks", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T08:00:00.000Z"));
    window.localStorage.clear();
    resetStaticDemoDatabase();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("parses FormData with JSON Blob and avatar File on POST and PUT /admin/venues", async () => {
    const ownerToken = await login("owner@soccerbooker.vn", "ADMIN");

    const createForm = new FormData();
    createForm.append(
      "venue",
      new Blob(
        [
          JSON.stringify({
            name: "Cụm Sân Demo Blob Mới",
            address: "123 Giải Phóng, Hai Bà Trưng, Hà Nội",
            description: "Mô tả cụm sân từ Blob",
          }),
        ],
        { type: "application/json" },
      ),
    );
    createForm.append("avatar", new File(["fake-image"], "venue.png", { type: "image/png" }));

    const createdRes = await localMockAdapter(
      makeConfig("POST", "/admin/venues", createForm, ownerToken),
    );
    expect(createdRes.status).toBe(201);
    expect(createdRes.data.name).toBe("Cụm Sân Demo Blob Mới");
    expect(createdRes.data.address).toBe("123 Giải Phóng, Hai Bà Trưng, Hà Nội");
    expect(createdRes.data.description).toBe("Mô tả cụm sân từ Blob");

    const venueId = createdRes.data.id as number;
    const updateForm = new FormData();
    updateForm.append(
      "venue",
      new Blob(
        [
          JSON.stringify({
            name: "Cụm Sân Blob Đã Sửa",
            address: "456 Minh Khai, Hai Bà Trưng, Hà Nội",
            description: "Mô tả cập nhật",
          }),
        ],
        { type: "application/json" },
      ),
    );

    const updatedRes = await localMockAdapter(
      makeConfig("PUT", `/admin/venues/${venueId}`, updateForm, ownerToken),
    );
    expect(updatedRes.status).toBe(200);
    expect(updatedRes.data.name).toBe("Cụm Sân Blob Đã Sửa");
    expect(updatedRes.data.address).toBe("456 Minh Khai, Hai Bà Trưng, Hà Nội");
    expect(updatedRes.data.description).toBe("Mô tả cập nhật");
  });

  it("isolates venues, pitches, services, bookings, schedules, and stats between Owner 1 and Owner 2", async () => {
    const owner1Token = await login("owner@soccerbooker.vn", "ADMIN");
    const owner2Token = await login("owner2@soccerbooker.vn", "ADMIN");
    const client1Token = await login("client@soccerbooker.vn", "PLAYER");
    const client2Token = await login("client2@soccerbooker.vn", "PLAYER");

    const owner1Venues = await localMockAdapter(makeConfig("GET", "/admin/venues", undefined, owner1Token));
    const owner2Venues = await localMockAdapter(makeConfig("GET", "/admin/venues", undefined, owner2Token));
    expect(owner1Venues.data.content).toHaveLength(5);
    expect(owner2Venues.data.content).toHaveLength(5);
    expect(owner1Venues.data.content.map((v: { id: string }) => Number(v.id))).toEqual([1, 2, 3, 4, 5]);
    expect(owner2Venues.data.content.map((v: { id: string }) => Number(v.id))).toEqual([6, 7, 8, 9, 10]);

    // Owner 1 cannot touch Owner 2's venue 6, pitch 10, or services
    await expectHttpError(
      localMockAdapter(makeConfig("PUT", "/admin/venues/6", { name: "Hack" }, owner1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("DELETE", "/admin/venues/6", undefined, owner1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("GET", "/admin/venues/6/pitches", undefined, owner1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("POST", "/admin/venues/6/pitches", { name: "Hack Pitch" }, owner1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("PUT", "/admin/pitches/10", { name: "Hack Pitch" }, owner1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("GET", "/admin/venues/6/services", undefined, owner1Token)),
      403,
    );

    // Owner 2 cannot touch Owner 1's booking 1
    await expectHttpError(
      localMockAdapter(makeConfig("GET", "/admin/bookings/1", undefined, owner2Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("PATCH", "/admin/bookings/1/status", { status: "CANCELLED" }, owner2Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("POST", "/admin/bookings/1/settle", { services: [] }, owner2Token)),
      403,
    );

    // CLIENT cannot access /admin/* endpoints
    await expectHttpError(
      localMockAdapter(makeConfig("GET", "/admin/venues", undefined, client1Token)),
      403,
    );
    await expectHttpError(
      localMockAdapter(makeConfig("GET", "/admin/bookings", undefined, client2Token)),
      403,
    );

    // Client 2 books pitch 10 (venue 6, owned by Owner 2) on tomorrow so slot is never in the past
    const bookingDate = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10);
    const client2Booking = await localMockAdapter(
      makeConfig(
        "POST",
        "/player/bookings",
        { pitchId: 10, bookingDate, timeSlotId: 2 },
        client2Token,
      ),
    );
    expect(client2Booking.status).toBe(201);

    // Owner 2 sees the booking; Owner 1 does not
    const owner2Bookings = await localMockAdapter(makeConfig("GET", "/admin/bookings", undefined, owner2Token));
    const owner1Bookings = await localMockAdapter(makeConfig("GET", "/admin/bookings", undefined, owner1Token));
    expect(owner2Bookings.data.content.some((b: { id: number }) => b.id === client2Booking.data.id)).toBe(true);
    expect(owner1Bookings.data.content.some((b: { id: number }) => b.id === client2Booking.data.id)).toBe(false);

    // Owner 2 schedules only include Owner 2's pitches
    const owner2Schedules = await localMockAdapter(
      makeConfig("GET", "/admin/bookings/schedules", undefined, owner2Token, { date: bookingDate }),
    );
    expect(owner2Schedules.data.every((s: { pitchId: number }) => s.pitchId >= 10)).toBe(true);

    // Dashboard stats timeRange filter for Owner 1
    const statsToday = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/stats", undefined, owner1Token, { timeRange: "today" }),
    );
    const stats30d = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/stats", undefined, owner1Token, { timeRange: "30d" }),
    );
    expect(statsToday.data.totalBookings).toBe(2);
    expect(stats30d.data.totalBookings).toBe(3);

    const recentToday = await localMockAdapter(
      makeConfig("GET", "/admin/dashboard/recent-orders", undefined, owner1Token, { timeRange: "today" }),
    );
    expect(recentToday.data).toHaveLength(2);
  });

  it("supports maintenance block-slot and unblock-slot with owner isolation", async () => {
    const owner1Token = await login("owner@soccerbooker.vn", "ADMIN");
    const owner2Token = await login("owner2@soccerbooker.vn", "ADMIN");
    const clientToken = await login("client@soccerbooker.vn", "PLAYER");

    const blockDate = "2026-12-25";

    // Owner 2 cannot block Owner 1's pitch 1
    await expectHttpError(
      localMockAdapter(
        makeConfig(
          "POST",
          "/admin/pitches/1/block-slot",
          { blockDate, timeSlotId: 2, reason: "Hack" },
          owner2Token,
        ),
      ),
      403,
    );

    // Owner 1 blocks pitch 1 slot 2
    const blockRes = await localMockAdapter(
      makeConfig(
        "POST",
        "/admin/pitches/1/block-slot",
        { blockDate, timeSlotId: 2, reason: "Thay bóng đèn LED" },
        owner1Token,
      ),
    );
    expect(blockRes.status).toBe(201);

    const schedRes = await localMockAdapter(
      makeConfig("GET", "/admin/bookings/schedules", undefined, owner1Token, { date: blockDate, venueId: 1 }),
    );
    const pitch1Sched = schedRes.data.find((p: { pitchId: number }) => p.pitchId === 1);
    expect(pitch1Sched.slots[1].status).toBe("MAINTENANCE");
    expect(pitch1Sched.slots[1].customerName).toBe("Thay bóng đèn LED");

    // Client cannot book blocked slot -> 409
    await expectHttpError(
      localMockAdapter(
        makeConfig("POST", "/player/bookings", { pitchId: 1, bookingDate: blockDate, timeSlotId: 2 }, clientToken),
      ),
      409,
    );

    // Owner 1 unblocks pitch 1 slot 2
    const unblockRes = await localMockAdapter(
      makeConfig(
        "DELETE",
        "/admin/pitches/1/block-slot",
        undefined,
        owner1Token,
        { blockDate, timeSlotId: 2 },
      ),
    );
    expect(unblockRes.status).toBe(200);

    const schedAfter = await localMockAdapter(
      makeConfig("GET", "/admin/bookings/schedules", undefined, owner1Token, { date: blockDate, venueId: 1 }),
    );
    const pitch1After = schedAfter.data.find((p: { pitchId: number }) => p.pitchId === 1);
    expect(pitch1After.slots[1].status).toBe("AVAILABLE");
  });

  it("migrates legacy localStorage data lacking owner2 and client2", async () => {
    const raw = window.localStorage.getItem("soccer_booker_static_db_v1");
    expect(raw).toBeTruthy();
    const legacy = JSON.parse(raw!);
    legacy.users = legacy.users.filter((u: { id: number }) => u.id === 1 || u.id === 2);
    legacy.venues = legacy.venues.map((v: { id: number; ownerUserId: number }) => ({ ...v, ownerUserId: 1 }));
    legacy.seq.user = 3;
    window.localStorage.setItem("soccer_booker_static_db_v1", JSON.stringify(legacy));

    const owner2Token = await login("owner2@soccerbooker.vn", "ADMIN");
    const client2Token = await login("client2@soccerbooker.vn", "PLAYER");
    expect(owner2Token).toMatch(/^sb-local-/);
    expect(client2Token).toMatch(/^sb-local-/);

    const owner2Venues = await localMockAdapter(makeConfig("GET", "/admin/venues", undefined, owner2Token));
    expect(owner2Venues.data.content).toHaveLength(5);
  });

  it("supports JSON venue description/imageUrl, owner_bk isolation, and GET /admin/feedback + reply", async () => {
    const ownerBkToken = await login("owner_bk@soccerbooker.vn", "ADMIN");

    const bkVenues = await localMockAdapter(makeConfig("GET", "/admin/venues", undefined, ownerBkToken));
    expect(bkVenues.data.content.map((v: { id: string }) => Number(v.id))).toEqual([1]);

    // owner_bk cannot edit venue 2
    await expectHttpError(
      localMockAdapter(makeConfig("PUT", "/admin/venues/2", { name: "Hack" }, ownerBkToken)),
      403,
    );

    const updatedBk = await localMockAdapter(
      makeConfig(
        "PUT",
        "/admin/venues/1",
        {
          name: "Cụm Sân Bóng Đá Bách Khoa",
          address: "Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội",
          district: "Hai Bà Trưng",
          description: "Mặt cỏ mới nâng cấp 2026",
          imageUrl: "data:image/jpeg;base64,ZmFrZQ==",
        },
        ownerBkToken,
      ),
    );
    expect(updatedBk.status).toBe(200);
    expect(updatedBk.data.description).toBe("Mặt cỏ mới nâng cấp 2026");
    expect(updatedBk.data.imageUrl).toBe("data:image/jpeg;base64,ZmFrZQ==");

    const playerVenues = await localMockAdapter(makeConfig("GET", "/player/venues"));
    const bkPublic = playerVenues.data.content.find((v: { id: number }) => v.id === 1);
    expect(bkPublic.description).toBe("Mặt cỏ mới nâng cấp 2026");
    expect(bkPublic.imageUrl).toBe("data:image/jpeg;base64,ZmFrZQ==");

    const avail = await localMockAdapter(
      makeConfig("GET", "/player/venues/1/availability", undefined, undefined, { date: "2026-12-22" }),
    );
    expect(avail.data.description).toBe("Mặt cỏ mới nâng cấp 2026");
    expect(avail.data.imageUrl).toBe("data:image/jpeg;base64,ZmFrZQ==");
    expect(avail.data.address).toContain("Đại Cồ Việt");

    const fbBefore = await localMockAdapter(
      makeConfig("GET", "/admin/feedback", undefined, ownerBkToken, { venueId: 1 }),
    );
    expect(fbBefore.status).toBe(200);
    expect(fbBefore.data.summary.totalReviews).toBeGreaterThanOrEqual(1);
    expect(fbBefore.data.summary.totalComments).toBeGreaterThanOrEqual(1);

    const replyRes = await localMockAdapter(
      makeConfig("POST", "/pitches/1/comments", { content: "Sân tối thứ 6 còn slot 19h ạ." }, ownerBkToken),
    );
    expect(replyRes.status).toBe(201);

    const fbAfter = await localMockAdapter(
      makeConfig("GET", "/admin/feedback", undefined, ownerBkToken, { venueId: 1 }),
    );
    expect(fbAfter.data.comments.some((c: { content: string }) => c.content === "Sân tối thứ 6 còn slot 19h ạ.")).toBe(true);
  });
});
