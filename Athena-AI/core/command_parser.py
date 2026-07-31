import re


def parse_command(text):
    """
    Takes raw text from speech-to-text or user input and decides which action to trigger.
    Returns a tuple: (command_name, extra_data)
    If no explicit action is matched, returns ("unknown", text) so the LLM processes
    the request intelligently.
    """
    if not text:
        return ("unknown", None)

    text = text.lower().strip()

    # --- Open app ---
    if text.startswith("open ") or text.startswith("launch "):
        app_name = text.split(" ", 1)[1].strip()
        if app_name and len(app_name) < 30 and not app_name.startswith("to "):
            return ("open_app", app_name)

    # --- System status ---
    system_status_phrases = [
        "system status", "system health", "cpu usage", "ram usage",
        "battery status", "battery level", "check cpu", "check ram",
        "memory usage", "hardware status", "what is my cpu usage",
        "what is my battery level", "check system"
    ]
    if any(phrase in text for phrase in system_status_phrases) or text in ["status", "system"]:
        return ("system_status", None)

    # --- Web search ---
    if text.startswith("search for ") or text.startswith("search the web for ") or text.startswith("google "):
        for prefix in ["search the web for ", "search for ", "google "]:
            if text.startswith(prefix):
                query = text[len(prefix):].strip()
                return ("web_search", query)
    elif text.startswith("search ") and not any(term in text for term in ["search algorithm", "search engine", "search pattern"]):
        query = text[len("search "):].strip()
        if query:
            return ("web_search", query)

    # --- Calculator / Math ---
    if text.startswith("calculate "):
        return ("calculate", text[len("calculate "):].strip())

    # --- Weather ---
    weather_keywords = ["weather in ", "weather for ", "weather of ", "what is the weather", "current weather", "how is the weather"]
    if any(kw in text for kw in weather_keywords) or text == "weather":
        city = ""
        for kw in ["weather in ", "weather for ", "weather of "]:
            if kw in text:
                city = text.split(kw, 1)[1].strip()
                break
        return ("weather", city)

    # --- Exit ---
    if (
        "exit" in text
        or "quit" in text
        or "goodbye" in text
        or "stop listening" in text
        or "go to sleep" in text
    ):
        return ("exit", None)

    # --- Fall through to LLM for intelligent AI responses ---
    return ("unknown", text)


if __name__ == "__main__":
    test_inputs = [
        "open chrome",
        "what's my cpu usage",
        "search for python tutorials",
        "google best pizza recipe",
        "calculate 5 plus 3",
        "weather in London",
        "what is a cpu",
        "how does solar energy work",
        "goodbye"
    ]
    for t in test_inputs:
        print(f"Input: {t!r} -> {parse_command(t)}")

