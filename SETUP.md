# Hướng dẫn đưa lên GitHub Profile (`N-Truong2000`)

1. Trên GitHub, tạo repository mới tên **`N-Truong2000`** (trùng đúng username), chọn **Public**.
2. Copy toàn bộ nội dung thư mục `github-profile-N-Truong2000/` này vào repo đó và push lên nhánh `main`:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "feat: initial amber-orange pixel profile"
   git remote add origin https://github.com/N-Truong2000/N-Truong2000.git
   git push -u origin main
   ```
3. Vào **Settings → Actions → General → Workflow permissions** → chọn **Read and write permissions** → **Save**.
4. Vào tab **Actions** → chọn **Refresh Profile Cards** → bấm **Run workflow** để GitHub tự kéo số liệu thật của bạn (stats, commits, languages, streak) và cập nhật các SVG.
5. Khi muốn sửa tên, bio, 2 project giả lập hoặc link LinkedIn/Email: sửa file `profile/config.json` rồi chạy:
   ```powershell
   node profile/render.mjs
   ```
   (hoặc push lên `main`, GitHub Actions sẽ tự render lại).
