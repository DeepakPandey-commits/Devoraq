from PIL import Image, ImageDraw

logo_path = r"c:\Users\Deepak Pandey\Desktop\devpulse\src\assets\branding\devoraq-logo.png"
img = Image.open(logo_path).convert("RGBA")
width, height = img.size

# Precise crop box around the Devoraq D/Q symbol mark
# Left: 320, Top: 270, Right: 930, Bottom: 720
crop_box = (300, 270, 954, 720)
symbol_img = img.crop(crop_box)

# Save pristine cropped icon with original dark background (high quality)
icon_path = r"c:\Users\Deepak Pandey\Desktop\devpulse\src\assets\branding\devoraq-icon.png"
symbol_img.save(icon_path, "PNG")
print(f"Saved pristine Devoraq icon to {icon_path} with size {symbol_img.size}")

# Also create a version with a subtle rounded dark mask for favicon/avatar use
sq_size = max(symbol_img.size)
sq_img = Image.new("RGBA", (sq_size, sq_size), (13, 15, 16, 255))
offset = ((sq_size - symbol_img.width) // 2, (sq_size - symbol_img.height) // 2)
sq_img.paste(symbol_img, offset)

sq_icon_path = r"c:\Users\Deepak Pandey\Desktop\devpulse\src\assets\branding\devoraq-symbol-sq.png"
sq_img.save(sq_icon_path, "PNG")
print(f"Saved square Devoraq symbol to {sq_icon_path}")
