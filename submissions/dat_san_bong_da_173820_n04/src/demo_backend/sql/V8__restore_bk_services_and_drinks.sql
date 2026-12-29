-- =============================================================================
-- V8: Restore Bach Khoa services + add drink service
--     to all other active pitch complexes
-- =============================================================================

-- 1. Restore the 3 original services for Bach Khoa (complex_id = 1)
--    (while keeping "Thuê bóng" 100,000 VND from V7)
INSERT INTO venue_services (complex_id, name, description, price, unit, status)
SELECT 1, v.name, v.description, v.price, v.unit, 'ACTIVE'
FROM (
  VALUES
    ('Nước suối / Trà đá (Bình)', 'Thùng nước lạnh phục vụ tại sân', 30000, 'Bình'),
    ('Thuê áo pít + bóng thi đấu', 'Bộ 14 áo chia đội và bóng số 5', 50000, 'Lượt'),
    ('Thuê trọng tài bắt trận', 'Trọng tài điều hành 90 phút', 150000, 'Trận')
) AS v(name, description, price, unit)
WHERE NOT EXISTS (
  SELECT 1 FROM venue_services vs WHERE vs.complex_id = 1 AND vs.name = v.name
);

-- 2. Add drink service ("Nước suối / Trà đá (Bình)") to all other active complexes
INSERT INTO venue_services (complex_id, name, description, price, unit, status)
SELECT pc.complex_id,
       'Nước suối / Trà đá (Bình)',
       'Thùng nước lạnh phục vụ tại sân',
       30000,
       'Bình',
       'ACTIVE'
FROM pitch_complexes pc
WHERE pc.status = 'ACTIVE'
  AND pc.complex_id <> 1
  AND NOT EXISTS (
    SELECT 1 FROM venue_services vs
    WHERE vs.complex_id = pc.complex_id
      AND vs.name = 'Nước suối / Trà đá (Bình)'
  );
