
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from google import genai


# --------------------------------------------------
# 1. Locate the project root and load .env
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]
ENV_PATH = PROJECT_ROOT / ".env"

load_dotenv(ENV_PATH)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError(
        f"GEMINI_API_KEY not found.\n"
        f"Expected .env file at: {ENV_PATH}\n"
        "Add GEMINI_API_KEY=your_actual_key to that file."
    )


# --------------------------------------------------
# 2. Initialize Gemini client
# --------------------------------------------------

client = genai.Client(api_key=api_key)

# Use the model name suggested by your API error.
MODEL_NAME = "gemini-3.5-flash-lite"

# --------------------------------------------------
# 3. Test Gemini with automatic retries
# --------------------------------------------------

MAX_ATTEMPTS = 3
success = False

for attempt in range(1, MAX_ATTEMPTS + 1):
    try:
        print(
            f"\nSending request to Gemini "
            f"(attempt {attempt}/{MAX_ATTEMPTS})..."
        )

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=(
                "Explain SHAP explainability in simple English "
                "in two short sentences."
            ),
        )

        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        print("\nGemini connection successful!")
        print("-" * 45)
        print(response.text)
        print("-" * 45)

        success = True
        break

    except Exception as exc:
        error_message = str(exc)
        print(f"\nRequest failed: {type(exc).__name__}")

        is_temporary = any(
            marker in error_message.upper()
            for marker in (
                "503",
                "UNAVAILABLE",
                "429",
                "RESOURCE_EXHAUSTED",
                "500",
                "INTERNAL",
            )
        )

        if is_temporary and attempt < MAX_ATTEMPTS:
            wait_seconds = attempt * 10

            print(
                f"Temporary API issue. "
                f"Retrying in {wait_seconds} seconds..."
            )

            time.sleep(wait_seconds)

        else:
            print(f"Details: {error_message}")
            break


# --------------------------------------------------
# 4. Final status
# --------------------------------------------------

if not success:
    print(
        "\nGemini test was unsuccessful. "
        "Check the error above before proceeding."
    )
else:
    print("\nTest completed. Gemini is responding.")
