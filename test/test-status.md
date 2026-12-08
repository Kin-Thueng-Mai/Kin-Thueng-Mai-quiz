# บันทึกสถานะการทดสอบ Quiz

อัปเดตวันที่ 2026-12-08 (Asia/Bangkok)

## ขอบเขต

ทดสอบ `Kin-Thueng-Mai-quiz` บน Windows ด้วย Node.js 22.23.3 และ Bun 1.4.5 จาก commit `918c102` พร้อมการแก้ไขระบบเก็บรายงานในเครื่อง รายการไฟล์ที่ยังไม่ได้ commit เวลา และคำสั่งอยู่ใน `run.json` ของแต่ละรอบ

## หลักฐานก่อนเริ่มเก็บรายงาน

จาก output ในแชตวันที่ 2026-12-07 ขณะ checkout ของ `918c102` ยังสะอาด

- `bun run dev` สร้าง Worker types และ compile Worker TypeScript ได้ โดย watcher แสดง `Found 0 errors`
- `GET http://localhost:3000/` ตอบ HTTP 200 และมี React entry
- `GET http://localhost:3000/api/health` ตอบ HTTP 200 และ `status: healthy`

หลักฐานรอบนี้อยู่ในแชต ไม่ได้เก็บ log เป็นไฟล์แยก และไม่ได้ตรวจ typecheck ฝั่ง app/node ทั้งหมดในรอบนั้น

## ผลที่บันทึกครั้งแรกบนเครื่อง (`918c102`)

- **Smoke ผ่าน** หน้าแรกตอบ HTTP 200 และ health API ตอบ `healthy` หลังเปิด dev server ใหม่ [หลักฐาน](../test-results/2026-12-07T08-17-37-902Z-smoke-70bddd89/run.json)
- **Typecheck ผ่าน** `app`, `node`, `worker` และการสร้าง Worker types ผ่านครบ [หลักฐาน](../test-results/2026-12-07T08-16-48-177Z-typecheck-1aee34ff/run.json)
- **Unit ผ่าน 204/204** ครอบคลุมคะแนน อันดับ สถานะผู้เล่น ผลสอบ และบริการ AI แบบจำลอง [รายงาน](../test-results/2026-12-07T08-10-56-924Z-unit-fc7cc3c4/results.json)
- **Integration ผ่าน 23/23** รวม API, WebSocket, reconnect, 15 คนในห้องเดียว และ 2 ห้องพร้อมกันห้องละ 15 คน [รายงาน](../test-results/2026-12-07T08-11-52-036Z-integration-36b930df/results.json)
- **React ไม่ผ่าน** ผ่าน 63/72 มี 9 เคสไม่ผ่านใน toast, ข้อความอัปเดต PWA และขีดจำกัดจำนวนตัวอักษร [รายงาน](../test-results/2026-12-07T08-10-37-044Z-react-65557de5/results.json)
- **Storybook ไม่ผ่าน** ผ่าน 126/134 หลังติดตั้ง Chromium มี 8 เคสไม่ผ่าน เช่น ชื่อปุ่มและข้อความในหน้าจอไม่ตรงกับที่เทสค้นหา [รายงาน](../test-results/2026-12-07T08-16-48-195Z-storybook-24f21781/results.json)
- **E2E ไม่ผ่าน** ผ่าน 4/17 หลังติดตั้ง Chromium ส่วน 13 เคสไม่ผ่านครอบคลุมหน้าแรก ฟอร์มควิซ และหน้าผู้เล่น ตัวอย่างเช่น เทสหาองค์ประกอบด้วยชื่อภาษาอังกฤษที่ UI เปลี่ยนไปแล้ว [รายงาน Playwright](../test-results/2026-12-07T08-16-48-179Z-e2e-2a790124/playwright-report/index.html)
- **Load ผ่านที่ 150 คนบนเครื่องนี้** ผู้เล่นเข้าครบ 150/150 ได้รับผลจบเกมครบและระบบบันทึกผลครบทั้ง 150 คน ใช้เวลารวม 51 วินาทีโดยไม่มีผู้เล่นหลุด การทดสอบนี้ใช้ห้องเดียวและควิซอุ่นเครื่อง 2 ข้อบน Worker จำลองแยกที่ `127.0.0.1:3001` [รายงาน](../test-results/2026-12-07T08-18-30-579Z-load-586f2c0d/results.json)
- **Knip ไม่ผ่าน** แจ้งไฟล์และ export ที่ตรวจไม่พบการใช้งาน รวมถึง `lint-staged` [หลักฐาน](../test-results/2026-12-07T08-12-19-121Z-knip-5ca2ceaa/stdout.log)
- **ยังไม่ได้ตรวจ** การเรียก AI จริงบน Cloudflare

## ทดสอบผู้เล่นเพิ่มเติม

ทดสอบห้องละหนึ่งเกมบน Worker จำลองแยกในเครื่อง รอบ 400 และ 500 คนทยอยเปิดการเชื่อมต่อภายใน 5 วินาที ผลส่วนนี้ยังไม่ครอบคลุมอุปกรณ์หรือเครือข่ายของผู้อบรมจริง และยังไม่ได้ทดสอบโหลดบน Cloudflare production

- **200 คนผ่านควิซอบรมครบ 20 ข้อ** เข้าห้องและจบเกมครบ 200/200 คน ทุกคนได้รับเฉลยครบทั้ง 20 ข้อ ระบบตอบรับ 4,000 คำตอบและบันทึกผลครบทุกคน ไม่มีผู้เล่นหลุด ใช้เวลารวม 6 นาที 23 วินาที [รายงาน](../test-results/2026-12-07T08-22-37-656Z-load-32f8d387/results.json)
- **400 คนผ่าน** เข้าห้องและจบควิซอุ่นเครื่อง 2 ข้อครบ 400/400 คน ได้รับเฉลยครบทุกข้อ ระบบตอบรับ 800 คำตอบและบันทึกผลครบทุกคน ไม่มีผู้เล่นหลุด ใช้เวลารวม 60 วินาที [รายงาน](../test-results/2026-12-07T08-25-41-517Z-load-b8f8eeda/results.json)
- **500 คนห้องเดียวเข้าไม่ครบตามเพดาน** เข้าห้องสำเร็จ 400/500 คน อีก 100 คนได้รับ `GAME_FULL` ตาม [เพดาน 400 คนต่อห้อง](../worker/game/constants.ts) สคริปต์รอผู้เล่นครบ 500 ก่อนเริ่มเกม จึงจบด้วย `TIMEOUT` หลัง 90 วินาที [รายงาน](../test-results/2026-12-07T08-23-54-104Z-load-0e4f593b/results.json)

## ตรวจซ้ำหลังแก้ CI (`c318b35` พร้อมแพตช์ในเครื่อง)

[GitHub Actions รอบก่อนแก้](https://github.com/Kin-Thueng-Mai/Kin-Thueng-Mai-quiz/actions/runs/47777671123) ผ่าน 5 จาก 9 checks โดย React, Storybook และ Knip ล้มเหลว ส่วน E2E ถูกยกเลิกเมื่อถึงขีดจำกัดเวลาของ job

- **React ผ่าน 72/72** [รายงานในเครื่อง](../test-results/2026-12-07T08-39-25-424Z-react-bc3d6664/results.json)
- **Storybook ผ่าน 134 เคส** และข้าม 2 เคสตามการตั้งค่าเดิม [รายงานในเครื่อง](../test-results/2026-12-07T08-37-34-867Z-storybook-9751ea65/results.json)
- **E2E ผ่าน 17/17** บนเซิร์ฟเวอร์แยกและใช้ Playwright 1 worker แบบ CI [รายงานในเครื่อง](../test-results/2026-12-07T08-41-19-653Z-e2e-2e3f2d0c/playwright-report/index.html)
- **Unit ผ่าน 204/204** และ **Integration ผ่าน 24/24** [Unit](../test-results/2026-12-07T08-39-35-054Z-unit-4cbf97fe/results.json) · [Integration](../test-results/2026-12-07T08-39-27-550Z-integration-e2bfab64/results.json)
- **Typecheck และ Knip ผ่าน** [Typecheck](../test-results/2026-12-07T08-39-25-463Z-typecheck-e20dac4d/run.json) · [Knip](../test-results/2026-12-07T08-37-34-867Z-knip-c127ec27/run.json)

## ผล CI บน GitHub ล่าสุดก่อนเพิ่มระบบเก็บรายงาน

commit `2761866` รวมการแก้ CI โดยผู้ดูแล repo แล้ว [GitHub Actions](https://github.com/Kin-Thueng-Mai/Kin-Thueng-Mai-quiz/actions/runs/47785254316) ผ่านครบ

ดูคำสั่งและตำแหน่งรายงานที่ [คู่มือทดสอบ](README.md)

## ตรวจหลัง pull วันที่ 8 ธันวาคม 2026

รวม `origin/main` ที่ `e2440f7` กับงานในเครื่อง `d21bda6` เป็น merge commit `106517a` ไม่มี conflict และเก็บงานเดิมทั้งสอง commit ไว้ครบ ระบบบันทึกผลทดสอบและการอัปโหลดหลักฐานทั้งห้าชุดใน CI ยังอยู่ ไม่มีการ push หรือ deploy ในรอบนี้

ทดสอบบน Windows ด้วย Node.js 22.23.3 และ Bun 1.4.5 ตั้ง `CF_LOCAL_VALIDATION=true` ใช้ dev server แยกที่ `http://127.0.0.1:3031` ไม่เรียก remote AI bindings

- **Format ผ่าน** `bun run format` จบด้วย exit code 0 ไม่มีเนื้อหาโค้ดเปลี่ยนหลังจัดรูปแบบ
- **Typecheck และ Knip ผ่าน** รอบ Typecheck ที่บันทึกใช้แคชจากการตรวจที่ผ่านใน hook ก่อนสร้าง merge commit [Typecheck](../test-results/2026-12-08T08-26-17-879Z-typecheck-0c43dd5b/run.json) · [Knip](../test-results/2026-12-08T08-26-17-879Z-knip-2cf34a5d/run.json)
- **Unit ผ่าน 204/204** [รายงาน](../test-results/2026-12-08T08-26-17-879Z-unit-bfca8e02/results.json)
- **React ผ่าน 72/72** [รายงาน](../test-results/2026-12-08T08-26-17-880Z-react-75711008/results.json)
- **Integration ผ่าน 24/24** รวม API, WebSocket และการเล่นร่วมกัน [รายงาน](../test-results/2026-12-08T08-28-01-289Z-integration-b4e144c2/results.json)
- **Storybook ผ่าน 134 เคส ข้าม 2 เคสตามการตั้งค่าเดิม** [รายงาน](../test-results/2026-12-08T08-28-01-305Z-storybook-94576d2f/results.json)
- **E2E ผ่าน 19/19** ไม่ต้อง retry ใช้ Chromium หนึ่ง worker และเซิร์ฟเวอร์ local ข้างต้น [รายงาน](../test-results/2026-12-08T08-29-59-468Z-e2e-ee0a83bd/playwright-report/index.html)
- **ข้อมูลชุดอบรมผ่าน** API ส่งชุดหลัก 20 ข้อ แบ่งครึ่ง 10/10 ข้อ อุ่นเครื่อง 2 ข้อ มีคำถาม NCDs ใหม่ทั้งสองข้อ และเลขเฉลยอยู่ในช่วงที่ถูกต้อง [ผลตรวจ](../test-results/post-pull-20261208-152617/training-quiz-api.json)
- **คำสั่ง build ปกติยังมีปัญหาตัวเรียกบน Windows** `bun run build` ล้มเหลวที่ `cf build` เพราะ spawn ไฟล์ `@cloudflare/vite-plugin/bin/cf-vite` ไม่สำเร็จ (`ENOENT`) ไฟล์ดังกล่าวมีอยู่จริง สคริปต์ build, dependencies และ config ส่วนนี้ไม่เปลี่ยนจากก่อน pull [log](../test-results/post-pull-20261208-152617/build.stdout.log)
- **เรียกตัว build โดยตรงผ่าน** `node node_modules/@cloudflare/vite-plugin/bin/cf-vite build` จบด้วย exit code 0 และสร้าง Worker/assets/PWA สำเร็จ ไม่ได้แก้สคริปต์ของโครงการเพื่อหลบปัญหาข้างต้น [ผลตรวจ](../test-results/post-pull-20261208-152617/build-direct.json) · [log](../test-results/post-pull-20261208-152617/build-direct.stdout.log)

รอบ Unit/React/Typecheck/Knip บันทึกสถานะไฟล์ก่อน refresh index หลัง format โดยตรวจเนื้อหาแล้วตรงกับ merge commit ทั้งหมด ผลนี้ไม่ครอบคลุม AI จริง การรับโหลดบน Cloudflare หรือการ deploy ไป production
