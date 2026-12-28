import sharp from "sharp";

for (const n of ["first_image", "project_ideas", "team_work", "clear_analytics"]) {
  await sharp(`public/${n}-removebg-preview.png`)
    .webp({ quality: 80 })
    .toFile(`public/${n}.webp`);
}

await sharp("public/first_image-removebg-preview.png")
  .resize(1200, 630, { fit: "contain", background: "#ffffff" })
  .flatten({ background: "#ffffff" })
  .png()
  .toFile("public/og.png");

console.log("Images ban gayi!");