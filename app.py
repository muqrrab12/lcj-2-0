import streamlit as st
from pathlib import Path

# ---------------- PAGE CONFIG ----------------
st.set_page_config(
    page_title="LCJ 2.0",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# ---------------- HIDE STREAMLIT UI ----------------
st.markdown(
    """
    <style>
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    header {visibility: hidden;}

    /* Remove default Streamlit padding */
    .block-container {
        padding-top: 0rem;
        padding-bottom: 0rem;
        padding-left: 0rem;
        padding-right: 0rem;
        max-width: 100%;
    }

    iframe {
        width: 100% !important;
    }
    </style>
    """,
    unsafe_allow_html=True
)

# ---------------- LOAD FRONTEND FILES ----------------
html = Path("index.html").read_text(encoding="utf-8")
js = Path("script.js").read_text(encoding="utf-8")

# ---------------- INJECT JS INTO HTML ----------------
html = html.replace("</body>", f"<script>{js}</script></body>")

# ---------------- RENDER APP ----------------
st.components.v1.html(
    html,
    height=4500,       # Large height to avoid cut-off
    scrolling=True
)
