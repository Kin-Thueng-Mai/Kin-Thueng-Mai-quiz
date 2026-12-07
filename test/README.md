# การทดสอบ Quiz

ดูความคืบหน้าที่ [บันทึกสถานะ](test-status.md) ส่วนหน้านี้อธิบายวิธีรันและอ่านหลักฐาน

## เตรียมเครื่อง

- ติดตั้ง Bun และ Node.js 24 ตาม `.nvmrc` แล้วรัน `bun install --frozen-lockfile`
- Integration, smoke และ load test ต้องมีเซิร์ฟเวอร์แยกต่างหาก: เปิดอีก terminal แล้วรัน `bun run dev`
- ถ้าต้องการปิด remote AI bindings สำหรับ local ให้ตั้ง `CF_LOCAL_VALIDATION=true` ก่อนเริ่ม dev server (PowerShell: `$env:CF_LOCAL_VALIDATION='true'`)
- Storybook/E2E ต้องมี Chromium: `bunx playwright install chromium`

## คำสั่ง

รันจาก root ของ repository:

```sh
bun run test:smoke
bun run test:unit
bun run test:react
bun run test:integration
bun run test:storybook
bun run test:e2e
```

Unit ตรวจ logic ฝั่ง Worker/shared, React ตรวจ component/hooks, integration ตรวจ API/WebSocket และการเล่นพร้อมกัน, Storybook ตรวจ component stories และ E2E ตรวจ flow โฮสต์/ผู้เล่นและตัวแก้ไขควิซผ่าน Chromium

Playwright จะเริ่มเซิร์ฟเวอร์ของตัวเอง ถ้ามีเซิร์ฟเวอร์เปิดอยู่แล้ว ให้ตั้ง URL ก่อนรัน (PowerShell):

```powershell
$env:TEST_BASE_URL='http://localhost:3000'
bun run test:e2e
```

`TEST_BASE_URL` ใช้กับ smoke/integration/E2E ค่าเริ่มต้นคือ `http://localhost:3000` ส่วน load test ใช้ `--base` เสมอเพื่อระบุเป้าหมายชัดเจน:

```sh
bun run test:load --base http://localhost:3000 --players 150
```

คำสั่งนี้สร้างห้องและจำลองผู้เล่นจนจบเกม หรือใช้ `--game <รหัสห้อง>` เพื่อให้คนจริงเป็นโฮสต์ อ่านตัวเลือกเพิ่มเติมที่ [load-players.mjs](load/load-players.mjs) การทดสอบจะสร้างข้อมูลในเซิร์ฟเวอร์เป้าหมาย จึงควรรันกับ local หรือระบบทดสอบที่ตั้งใจใช้

เก็บหลักฐานการตรวจคุณภาพด้วย:

```sh
bun run test:record typecheck
bun run test:record knip
```

## ผลแต่ละรอบอยู่ที่ไหน

ทุกคำสั่ง `test:*` ที่รันทดสอบด้านบนสร้างโฟลเดอร์ใหม่ `test-results/<เวลา UTC>-<ชุดทดสอบ>-<รหัส>/` โดยไม่ทับรอบก่อน:

- `run.json`: ชุดที่รัน เวลาเริ่ม/จบ ระยะเวลา commit รายการไฟล์ที่ยังไม่ commit คำสั่ง exit code สถานะ และลิงก์ CI ถ้ามี
- `stdout.log` / `stderr.log`: output ที่เกิดขึ้นจริง (ไฟล์สร้างเมื่อมี output)
- `results.json`: ผลรายข้อของ Vitest/Playwright หรือ metrics ของ load test ถ้าเครื่องมือสร้างรายงานได้
- `playwright-report/index.html`: ใช้ `bun run test:e2e:report` เพื่อเปิดรายงานล่าสุด หรือส่ง `test-results/<รอบ>/playwright-report` เป็น argument เพื่อเปิดรอบที่เลือก
- `artifacts/`: screenshots/traces ของ E2E ที่ล้มเหลวตามการตั้งค่า Playwright

`run.json` เป็น `RUNNING` ระหว่างรัน และเปลี่ยนเป็น `PASSED`, `FAILED` หรือ `INTERRUPTED` เมื่อจบ ถ้าปิดเครื่องหรือบังคับฆ่า process อาจค้างเป็น `RUNNING` ซึ่งห้ามนับว่าผ่าน การเริ่มเครื่องมือไม่ได้ก็ถือว่ารอบล้มเหลว และอาจไม่มี `results.json` ให้ดู `stderr.log`

`PASSED` ของรอบหมายถึงคำสั่งจบด้วย exit code 0 ต้องอ่านผลรายข้อและคำสั่งประกอบด้วย เช่น การกรองไฟล์ทดสอบหรือ `--list` ไม่ใช่หลักฐานว่าทั้งชุดผ่าน การทดสอบ AI ที่ใช้ mock ไม่ได้ยืนยันการเรียกโมเดลจริง และ smoke ไม่ได้ยืนยันว่าทุก flow ใช้งานได้

โฟลเดอร์ `test-results/` ถูก Git ignore อยู่แล้ว เก็บไว้บนเครื่องหรือส่งเป็น artifact ไฟล์สรุปและคู่มือนี้ติดตามด้วย Git ส่วนบันทึกสถานะอัปเดตด้วยคนจากหลักฐานจริง ไม่มีการเปลี่ยนผลเก่าเป็นผ่านอัตโนมัติ

## บันทึกความคืบหน้า

หลังรัน ให้อัปเดต [test-status.md](test-status.md) โดยระบุวันที่ สถานะ `ผ่าน / ไม่ผ่าน / ยังไม่ได้รัน / ติดปัญหา` ขอบเขต commit (รวมไฟล์ที่ยังไม่ commit) และตำแหน่งหลักฐาน ถ้ามีการแก้โค้ดหลังผลเดิม ให้ระบุว่าผลเดิมทดสอบกับเวอร์ชันใด

## GitHub Actions

[CI](../.github/workflows/ci.yml) อัปโหลดผล unit, React, Storybook, integration และ E2E ทั้งเมื่อผ่านและไม่ผ่าน โดยใช้ `!cancelled()` และตั้งอายุเก็บ 30 วัน (ยังขึ้นกับนโยบาย repository) เปิด Actions → เลือกรอบ → Artifacts ดาวน์โหลด `test-unit-*`, `test-react-*`, `test-storybook-*`, `test-integration-*` หรือ `playwright-e2e-*`

ถ้า job ถูกยกเลิกหรือหยุดก่อนเริ่มทดสอบ อาจไม่มี artifact ไม่ถือว่าผ่าน Load test เป็นคำสั่งรันเอง ไม่ได้ยิงโหลดใน CI อัตโนมัติ การแก้ workflow บนเครื่องจะมีผลหลังนำขึ้น GitHub แล้วเท่านั้น
