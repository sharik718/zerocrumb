from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
import os
from PIL import Image
import math

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, 'ZeroCrumb_Pitch_v2.pptx')

# Convert any WEBP images in assets to JPG copies (pptx doesn't support WEBP)
for fname in os.listdir(ASSETS):
    if fname.lower().endswith('.webp'):
        webp_path = os.path.join(ASSETS, fname)
        jpg_name = os.path.splitext(fname)[0] + '.jpg'
        jpg_path = os.path.join(ASSETS, jpg_name)
        if not os.path.exists(jpg_path):
            try:
                im = Image.open(webp_path).convert('RGB')
                im.save(jpg_path, 'JPEG')
                print(f'Converted {webp_path} -> {jpg_path}')
            except Exception as e:
                print(f'Warning: failed to convert {webp_path}: {e}')

prs = Presentation()
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Theme colors
PRIMARY = RGBColor(16, 124, 64)  # deep green
ACCENT = RGBColor(102, 187, 106)
TEXT = RGBColor(33, 33, 33)

# Utility functions

def add_title_slide(title, subtitle, footer, image_path=None):
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)
    if image_path and os.path.exists(image_path):
        slide.shapes.add_picture(image_path, 0, 0, width=prs.slide_width, height=prs.slide_height)
    title_box = slide.shapes.add_textbox(Inches(0.6), Inches(0.6), Inches(11.5), Inches(1.4))
    tf = title_box.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.name = 'Poppins'
    p.font.color.rgb = PRIMARY

    sub_box = slide.shapes.add_textbox(Inches(0.6), Inches(1.6), Inches(11.5), Inches(1))
    st = sub_box.text_frame
    sp = st.paragraphs[0]
    sp.text = subtitle
    sp.font.size = Pt(18)
    sp.font.name = 'Poppins'
    sp.font.color.rgb = TEXT

    footer_box = slide.shapes.add_textbox(Inches(0.6), Inches(6.8), Inches(12), Inches(0.4))
    ft = footer_box.text_frame
    fp = ft.paragraphs[0]
    fp.text = footer
    fp.font.size = Pt(12)
    fp.font.italic = True
    fp.font.color.rgb = TEXT

    notes = slide.notes_slide.notes_text_frame
    notes.text = subtitle + "\n\nSpeaker notes: "
    return slide


def add_bullets_slide(title, bullets, notes_text, image_path=None, image_on_right=False):
    slide_layout = prs.slide_layouts[6]
    slide = prs.slides.add_slide(slide_layout)
    left = Inches(0.6)
    top = Inches(0.6)
    width = Inches(7.0)
    height = Inches(5.5)
    title_box = slide.shapes.add_textbox(left, Inches(0.3), Inches(11), Inches(0.6))
    t = title_box.text_frame
    tp = t.paragraphs[0]
    tp.text = title
    tp.font.size = Pt(28)
    tp.font.bold = True
    tp.font.name = 'Poppins'
    tp.font.color.rgb = PRIMARY

    box = slide.shapes.add_textbox(left, top, width, height)
    tf = box.text_frame
    tf.margin_top = Inches(0)
    for i, b in enumerate(bullets):
        p = tf.add_paragraph() if i>0 else tf.paragraphs[0]
        p.text = b
        p.level = 0
        p.font.size = Pt(16)
        p.font.name = 'Poppins'
        p.font.color.rgb = TEXT

    if image_path and os.path.exists(image_path):
        if image_on_right:
            img_left = Inches(8.4)
        else:
            img_left = Inches(9.2)
        slide.shapes.add_picture(image_path, img_left, Inches(1.1), width=Inches(3.6))

    notes = slide.notes_slide.notes_text_frame
    notes.text = notes_text
    return slide


# Content from README/Implementation summary
slides = [
    ("ZeroCrumb — Smart Food Rescue & Redistribution Platform",
     "Reduce food waste • Connect surplus food to those in need • AI + Logistics",
     "Demo / Version 2.0",
     os.path.join(ASSETS, 'bg-image.jpg.jpg')),

    ("The Problem",
     [
         "~1/3 of food produced is wasted globally; local surplus is frequent",
         "Donors struggle to discover recipients; pickups and logistics are manual",
         "Market apps focus on restaurants — NGO donation flows are missing locally",
     ],
     "State the scale and local frictions; frame the opportunity succinctly." , os.path.join(ASSETS, 'img1.jpg')),

    ("Our Solution (Product Snapshot)",
     [
         "All-in-one: Pantry, Marketplace, NGO donations, Restaurant surplus, Logistics",
         "AI-driven: personalized recipes, expiry alerts, donation recommendations",
         "Dynamic pricing + flash deals to maximize recovery before expiry",
     ],
     "Summarize the product and how each component reduces waste and friction." , os.path.join(ASSETS, 'img2.jpg')),

    ("Key Pages & User Flows",
     [
         "Dashboard: Pantry, Impact metrics, AI chat",
         "Marketplace: Dynamic pricing, categories, wishlist",
         "NGOs: Map, donate & request pickup",
         "Restaurants: Flash deals, surplus listings",
         "Logistics: Order tracking & driver assignment",
     ],
     "Walk through a simple donor or buyer flow and where impact is measured." , os.path.join(ASSETS, 'img3.jpg')),

    ("Core Features (Detailed)",
     [
         "Smart Pantry: expiry tracking, proactive alerts, storage tips",
         "AI Assistant (Gemini): pantry-aware recipes & donation suggestions",
         "Dynamic Marketplace: urgent price drops + flash deals",
         "NGO Integration: find, route, and schedule pickups",
         "Logistics: driver assignment, ETA, and live tracking",
     ],
     "Highlight concrete benefits and KPIs each feature drives." , os.path.join(ASSETS, 'img4.jpg')),

    ("Technology Stack & Architecture",
     [
         "Frontend: HTML5/CSS/Vanilla JS + Leaflet (maps)",
         "Backend: Node.js + Express — REST endpoints for chat, ngos, restaurants, marketplace, orders, donations",
         "AI: Google Gemini for chat, recipe and donation logic",
         "Data: LocalStorage & JSON for demo; design ready for DB migration",
     ],
     "High-level architecture emphasizing fast iteration and AI integration." , os.path.join(ASSETS, 'img1.jpg')),

    ("AI & Marketplace Mechanics",
     [
         "Gemini chat: contextual, pantry-driven guidance",
         "Pricing engine: automated discounts tied to expiry windows",
         "Flash deals: urgency mechanics to clear surplus quickly",
         "Personalization: higher conversion through tailored suggestions",
     ],
     "Explain how AI and pricing mechanics increase recovery and reduce waste.", os.path.join(ASSETS, 'img2.jpg')),

    ("Logistics & Impact Metrics",
     [
         "Real-time order tracking, driver assignment, ETA and timeline",
         "Impact tracking: meals saved, CO2 reduction, families helped",
         "Pilot estimates: 500 meals/month, ~400 kg CO2 avoided/month (conservative)",
     ],
     "Show measurement and KPIs and include visuals generated from pilot data.", os.path.join(ASSETS, 'chart_kpis.png')),

    ("Competitors: Market Apps (Too Good To Go, Karma)",
     [
         "Too Good To Go: strong B2C marketplace for restaurants/bakeries",
         "Karma: retail & restaurant surplus focus; not present locally",
         "Gap: limited NGO donation flows and end-to-end logistics",
     ],
     "Acknowledge strengths and highlight local availability gap as opportunity.", os.path.join(ASSETS, 'img4.jpg')),

    ("How ZeroCrumb Is Different & Why We’ll Win",
     [
         "Holistic: NGOs + restaurants + households + pantry — not just restaurants",
         "Operational: built-in donation workflows and pickup scheduling",
         "Smarter: Gemini AI for matching, recipes and expiry alerts",
         "Execution: integrated logistics to ensure fulfillment",
     ],
     "Conclude with competitive advantages and pilot-ready ask.", os.path.join(ASSETS, 'bg-image.jpg.jpg')),
]

# Add slides
def norm_image_path(path):
    if not path:
        return None
    if path.lower().endswith('.webp'):
        jpg = os.path.splitext(path)[0] + '.jpg'
        alt = jpg
        if os.path.exists(alt):
            return alt
    if os.path.exists(path):
        return path
    return None

add_title_slide(slides[0][0], slides[0][1], slides[0][2], image_path=norm_image_path(slides[0][3]))
for s in slides[1:]:
    # For KPI slide, place CO2 chart as illustration if available
    if s[0].startswith('Logistics & Impact'):
        add_bullets_slide(s[0], s[1], s[2], image_path=norm_image_path(os.path.join(ASSETS, 'chart_co2.png')), image_on_right=True)
    else:
        add_bullets_slide(s[0], s[1], s[2], image_path=norm_image_path(s[3]))

# Final Ask slide
ask_title = "Ask & Next Steps (Call to Action)"
ask_bullets = [
    "Pilot: onboard 10 restaurants + 5 NGOs in 3 months",
    "Partnerships: local NGOs, municipal support, corporate CSR",
    "Track: meals saved, active donors, orders completed, CO2 saved",
    "Request: feedback, pilot partners, funding/mentorship introductions",
]
add_bullets_slide(ask_title, ask_bullets, "End with a clear ask for pilots and resources.", image_path=norm_image_path(os.path.join(ASSETS, 'bg-image.jpg.webp')))

prs.save(OUT)
print(f"Presentation saved to: {OUT}")
