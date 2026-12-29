/* Twice the size it is shown at, for sharp screens. */
const SIZE = 112;

/** A small square copy of a picture, as text that can be stored. */
export async function smallPicture(url: string): Promise<string | undefined> {
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    canvas
      .getContext("2d")
      ?.drawImage(
        image,
        (image.naturalWidth - side) / 2,
        (image.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        SIZE,
        SIZE,
      );
    return canvas.toDataURL("image/png");
  } catch {
    /* Without a picture the workspace shows its initials. */
    return undefined;
  }
}
