import re
import requests

OLLAMA_CHAT_URL = "http://localhost:11434/api/chat"
OLLAMA_TAGS_URL = "http://localhost:11434/api/tags"
DEFAULT_MODEL = "mistral:latest"


def _clean_for_speech(text):
    """
    Strips common Markdown formatting the LLM might add,
    since TTS reads raw characters literally (e.g. saying "asterisk asterisk").
    """
    text = re.sub(r'\*\*(.*?)\*\*', r'\1', text)  # **bold** -> bold
    text = re.sub(r'\*(.*?)\*', r'\1', text)        # *italic* -> italic
    text = re.sub(r'`(.*?)`', r'\1', text)          # `code` -> code
    text = re.sub(r'#{1,6}\s*', '', text)           # markdown headers
    return text.strip()


def get_installed_models():
    """Returns a list of installed model names from Ollama."""
    try:
        res = requests.get(OLLAMA_TAGS_URL, timeout=2)
        if res.status_code == 200:
            models = res.json().get("models", [])
            return [m.get("name", "") for m in models if m.get("name")]
    except Exception:
        pass
    return [DEFAULT_MODEL]


def get_available_model():
    """Dynamically query installed Ollama models and pick the active one."""
    models = get_installed_models()
    if models:
        for name in models:
            if "mistral" in name.lower():
                return name
        return models[0]
    return DEFAULT_MODEL


def ask_llm(user_text, history=None, model_name=None):
    """
    history: list of {"role": "user"/"assistant", "content": str}
    Returns the model's reply as a string, cleaned of Markdown for speech.
    """
    system_prompt = {
        "role": "system",
        "content": (
            "You are Athena (Friday), an intelligent, highly knowledgeable, precise, and helpful AI Desktop Voice Assistant. "
            "Give accurate, intelligent, clear, and direct answers to every user request. "
            "Keep your responses concise (1 to 3 sentences for short queries unless a detailed explanation is requested) "
            "and avoid markdown symbols like asterisks, bullet points, or code blocks so responses sound natural when spoken."
        )
    }

    messages = [system_prompt] + (history or []) + [{"role": "user", "content": user_text}]

    # Determine model to use
    if model_name and model_name.strip():
        m_lower = model_name.lower().strip()
        if "mistral" in m_lower or "athena" in m_lower:
            model = get_available_model()
        else:
            model = model_name.strip()
    else:
        model = get_available_model()

    try:
        response = requests.post(
            OLLAMA_CHAT_URL,
            json={
                "model": model,
                "messages": messages,
                "stream": False
            },
            timeout=60
        )
        if response.status_code == 404:
            return f"Model '{model}' was not found in Ollama. Please run `ollama pull {model}`."

        response.raise_for_status()
        data = response.json()

        # Safely extract text from response dict
        if "message" in data and isinstance(data["message"], dict):
            raw_reply = data["message"].get("content", "")
        elif "response" in data:
            raw_reply = data.get("response", "")
        else:
            raw_reply = str(data)

        if not raw_reply:
            return "I processed your request, but received an empty response from Ollama."

        return _clean_for_speech(raw_reply)
    except requests.exceptions.Timeout:
        return "The AI engine is taking a bit longer to respond. Please try your prompt once more."
    except requests.exceptions.ConnectionError:
        return "Ollama service is offline. Start it by running `ollama serve` in your terminal."
    except Exception as e:
        return f"Unable to reach local AI engine: {e}"