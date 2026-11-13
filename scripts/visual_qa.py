import subprocess
import time
import os
import sys
from playwright.sync_api import sync_playwright

def run_visual_qa():
    print("Building guest-web for production preview...")
    subprocess.run(["pnpm", "--filter", "@wedding/guest-web", "build"], cwd="/home/obaid/Downloads/hafsha-zeeshan-wedding", check=True)

    print("Starting API backend server...")
    api_proc = subprocess.Popen(
        ["pnpm", "--filter", "@wedding/api", "start"],
        cwd="/home/obaid/Downloads/hafsha-zeeshan-wedding",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    time.sleep(3)

    print("Starting Vite preview server...")
    preview_proc = subprocess.Popen(
        ["npx", "vite", "preview", "--port", "5173"],
        cwd="/home/obaid/Downloads/hafsha-zeeshan-wedding/apps/guest-web",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    time.sleep(3)

    output_dir = "/home/obaid/Downloads/hafsha-zeeshan-wedding/docs/audits/screenshots/redesign"
    os.makedirs(output_dir, exist_ok=True)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # 1. Desktop Experience (1440 x 900)
            print("Capturing Desktop Views (1440x900)...")
            context_desktop = browser.new_context(viewport={"width": 1440, "height": 900})
            page_desktop = context_desktop.new_page()

            # Listen for console errors
            console_errors = []
            page_desktop.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

            page_desktop.goto("http://localhost:5173", wait_until="networkidle")
            # Capture Royal Preloader in action
            page_desktop.wait_for_timeout(500)
            page_desktop.screenshot(path=f"{output_dir}/00-royal-preloader.png", full_page=True)
            print("Saved 00-royal-preloader.png")

            # Wait for Royal Preloader to complete and fade out
            page_desktop.wait_for_timeout(2000)

            # Capture Desktop Envelope
            page_desktop.screenshot(path=f"{output_dir}/01-desktop-envelope-redesign.png", full_page=True)
            print("Saved 01-desktop-envelope-redesign.png")

            # Click Wax Seal to open invitation
            page_desktop.locator('text=Touch Seal to Open').first.click(force=True)
            page_desktop.wait_for_timeout(1600)

            # Capture Desktop Card I: 3D Wedding Invitation Face
            page_desktop.screenshot(path=f"{output_dir}/03-desktop-card-redesign.png", full_page=True)
            print("Saved 03-desktop-card-redesign.png")

            # Switch to Card II: Schedule
            page_desktop.click('button:has-text("Schedule")')
            page_desktop.wait_for_timeout(900)
            page_desktop.screenshot(path=f"{output_dir}/05-desktop-schedule-venue-redesign.png", full_page=True)
            print("Saved 05-desktop-schedule-venue-redesign.png")

            # Double click 3D card canvas to flip to Royal Emerald-Gold Back cover
            page_desktop.locator('div[title*="flip"]').dblclick(force=True)
            page_desktop.wait_for_timeout(1000)
            page_desktop.screenshot(path=f"{output_dir}/07-desktop-family-blessings-redesign.png", full_page=True)
            print("Saved 07-desktop-family-blessings-redesign.png (3D Monogram Back)")

            # Double click again to flip back to front
            page_desktop.locator('div[title*="flip"]').dblclick(force=True)
            page_desktop.wait_for_timeout(800)

            # Switch to Classic Reader View via Floating Action Button (FAB)
            page_desktop.click('button:has-text("Classic Reader")')
            page_desktop.wait_for_timeout(900)
            page_desktop.screenshot(path=f"{output_dir}/09-desktop-keepsake-card-redesign.png", full_page=True)
            print("Saved 09-desktop-keepsake-card-redesign.png (Classic Reader)")
            page_desktop.wait_for_timeout(900)
            page_desktop.screenshot(path=f"{output_dir}/09-desktop-keepsake-card-redesign.png", full_page=True)
            print("Saved 09-desktop-keepsake-card-redesign.png (Classic Reader)")

            page_desktop.close()
            context_desktop.close()

            # 2. Mobile Experience (375 x 812 - iPhone standard)
            print("Capturing Mobile Views (375x812)...")
            context_mobile = browser.new_context(
                viewport={"width": 375, "height": 812},
                user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1",
                is_mobile=True,
                has_touch=True,
            )
            page_mobile = context_mobile.new_page()

            page_mobile.goto("http://localhost:5173", wait_until="networkidle")
            page_mobile.wait_for_timeout(2500)

            # Capture Mobile Envelope
            page_mobile.screenshot(path=f"{output_dir}/02-mobile-envelope-redesign.png", full_page=True)
            print("Saved 02-mobile-envelope-redesign.png")

            # Click Wax Seal to open invitation on mobile
            page_mobile.locator('text=Touch Seal to Open').first.click(force=True)
            page_mobile.wait_for_timeout(1600)

            # Capture Mobile Card I: 3D Invitation
            page_mobile.screenshot(path=f"{output_dir}/04-mobile-card-redesign.png", full_page=True)
            print("Saved 04-mobile-card-redesign.png")

            # Switch to Card II: Schedule on mobile
            page_mobile.click('button:has-text("Schedule")')
            page_mobile.wait_for_timeout(900)
            page_mobile.screenshot(path=f"{output_dir}/06-mobile-schedule-venue-redesign.png", full_page=True)
            print("Saved 06-mobile-schedule-venue-redesign.png")

            # Double-click card on mobile to flip to back cover
            page_mobile.locator('div[title*="flip"]').dblclick(force=True)
            page_mobile.wait_for_timeout(1000)
            page_mobile.screenshot(path=f"{output_dir}/08-mobile-family-blessings-redesign.png", full_page=True)
            print("Saved 08-mobile-family-blessings-redesign.png (Mobile 3D Monogram Back)")

            # Switch to Classic Reader on mobile
            page_mobile.click('button:has-text("Classic Reader")')
            page_mobile.wait_for_timeout(900)
            page_mobile.screenshot(path=f"{output_dir}/10-mobile-keepsake-card-redesign.png", full_page=True)
            print("Saved 10-mobile-keepsake-card-redesign.png (Mobile Classic Reader)")

            page_mobile.close()
            context_mobile.close()

            # 3. Narrow Android Viewport (320px) check
            print("Verifying Narrow 320px Viewport...")
            context_narrow = browser.new_context(viewport={"width": 320, "height": 650})
            page_narrow = context_narrow.new_page()
            page_narrow.goto("http://localhost:5173", wait_until="networkidle")
            page_narrow.wait_for_timeout(800)
            # Verify no horizontal scrollbar / overflow
            scroll_width = page_narrow.evaluate("document.documentElement.scrollWidth")
            client_width = page_narrow.evaluate("document.documentElement.clientWidth")
            print(f"320px Check: scrollWidth={scroll_width}, clientWidth={client_width}")
            assert scroll_width <= client_width + 1, f"Horizontal overflow detected! {scroll_width} > {client_width}"
            page_narrow.close()
            context_narrow.close()

            browser.close()

        print("Visual QA Screenshots captured successfully!")
        if console_errors:
            print(f"Warning: {len(console_errors)} console errors detected: {console_errors}")
        else:
            print("Zero console errors detected.")

    finally:
        preview_proc.terminate()
        preview_proc.wait()
        api_proc.terminate()
        api_proc.wait()

if __name__ == "__main__":
    run_visual_qa()
