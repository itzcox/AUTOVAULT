import sharp from "sharp";

export async function partPhoto(
  file: File,
): Promise<{ jpeg: string } | { error: string }> {
  if (!file.size || file.size > 750000)
    return { error: "Choose a photo up to 750 KB." };
  try {
    const image = sharp(await file.arrayBuffer(), {
      limitInputPixels: 16000000,
    });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format))
      return { error: "Choose a JPEG, PNG or WebP photo." };
    const buffer = await image
      .rotate()
      .resize({
        width: 800,
        height: 800,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 72 })
      .toBuffer();
    const jpeg = buffer.toString("base64");
    return jpeg.length <= 700000
      ? { jpeg }
      : { error: "Choose a smaller photo." };
  } catch {
    return { error: "This image could not be read." };
  }
}
