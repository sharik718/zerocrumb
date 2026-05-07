from pptx import Presentation
from pptx.util import Inches, Pt
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
IN_PPT = os.path.join(ROOT, 'ZeroCrumb_Pitch_v2.pptx')
OUT_PPT = os.path.join(ROOT, 'ZeroCrumb_Pitch_v2_aligned.pptx')

prs = Presentation(IN_PPT)
slide_w = prs.slide_width
slide_h = prs.slide_height

# Heuristic adjustments: move pictures to right if overlapping text
for slide in prs.slides:
    pics = []
    texts = []
    for shape in slide.shapes:
        if not shape.has_text_frame and shape.shape_type == 13:  # picture
            pics.append(shape)
        if shape.has_text_frame:
            texts.append(shape)
    for pic in pics:
        p_left = pic.left
        p_top = pic.top
        p_right = pic.left + pic.width
        p_bottom = pic.top + pic.height
        for tx in texts:
            t_left = tx.left
            t_top = tx.top
            t_right = tx.left + tx.width
            t_bottom = tx.top + tx.height
            # check overlap
            horiz = not (p_right < t_left or p_left > t_right)
            vert = not (p_bottom < t_top or p_top > t_bottom)
            if horiz and vert:
                # move picture to right side with margin
                margin = Inches(0.3)
                new_left = max(slide_w - pic.width - margin, Inches(7))
                pic.left = int(new_left)
    # Heuristic: reduce large text font sizes if very long
    for shape in texts:
        txt = shape.text
        if len(txt) > 400:
            for p in shape.text_frame.paragraphs:
                for run in p.runs:
                    try:
                        run.font.size = Pt(12)
                    except Exception:
                        pass
        elif len(txt) > 250:
            for p in shape.text_frame.paragraphs:
                for run in p.runs:
                    try:
                        run.font.size = Pt(14)
                    except Exception:
                        pass

prs.save(OUT_PPT)
print('Aligned PPT saved to:', OUT_PPT)

# Attempt PDF export with LibreOffice (soffice). If not available, just stop.
import subprocess
try:
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', OUT_PPT, '--outdir', ROOT], check=True)
    print('PDF exported to:', os.path.join(ROOT, 'ZeroCrumb_Pitch_v2_aligned.pdf'))
except Exception as e:
    print('LibreOffice conversion failed or not available:', e)
    print('You can convert', OUT_PPT, 'to PDF locally (LibreOffice or PowerPoint).')
