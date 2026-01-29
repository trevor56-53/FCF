from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import os

def create_favicon_from_logo(logo_path, output_dir):
    """
    Creates favicon assets from the logo, focusing on the buffalo head.
    """
    os.makedirs(output_dir, exist_ok=True)
    
    img = Image.open(logo_path).convert("RGBA")
    width, height = img.size
    
    center_x, center_y = width // 2, int(height * 0.38)
    crop_size = int(min(width, height) * 0.45)
    
    left = center_x - crop_size // 2
    top = center_y - crop_size // 2
    right = center_x + crop_size // 2
    bottom = center_y + crop_size // 2
    
    cropped = img.crop((left, top, right, bottom))
    
    mask = Image.new("L", cropped.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse([0, 0, cropped.size[0], cropped.size[1]], fill=255)
    
    mask = mask.filter(ImageFilter.GaussianBlur(3))
    
    result = Image.new("RGBA", cropped.size, (0, 0, 0, 0))
    result.paste(cropped, (0, 0), mask)
    
    enhancer = ImageEnhance.Contrast(result)
    result = enhancer.enhance(1.2)
    
    enhancer = ImageEnhance.Sharpness(result)
    result = enhancer.enhance(1.5)
    
    sizes = [512, 256, 64, 32, 16]
    images = {}
    
    for size in sizes:
        resized = result.resize((size, size), Image.Resampling.LANCZOS)
        
        if size <= 32:
            enhancer = ImageEnhance.Sharpness(resized)
            resized = enhancer.enhance(2.0)
            enhancer = ImageEnhance.Contrast(resized)
            resized = enhancer.enhance(1.3)
        
        output_path = os.path.join(output_dir, f"favicon-{size}x{size}.png")
        resized.save(output_path, "PNG")
        images[size] = resized
        print(f"Created: {output_path}")
    
    ico_path = os.path.join(output_dir, "favicon.ico")
    images[256].save(
        ico_path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (64, 64), (256, 256)]
    )
    print(f"Created: {ico_path}")
    
    full_logo = img.copy()
    full_logo_size = 512
    full_logo.thumbnail((full_logo_size, full_logo_size), Image.Resampling.LANCZOS)
    full_logo_path = os.path.join(output_dir, "logo-full.png")
    full_logo.save(full_logo_path, "PNG")
    print(f"Created: {full_logo_path}")
    
    print("\nFavicon generation complete!")
    print(f"All files saved to: {output_dir}/")

if __name__ == "__main__":
    logo_path = "attached_assets/69a766f3-1188-4faa-95e1-8c8b96a8eae7_1769700262929.png"
    output_dir = "favicon"
    create_favicon_from_logo(logo_path, output_dir)
