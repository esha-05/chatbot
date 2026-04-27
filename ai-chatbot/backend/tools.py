import httpx
import os
import math
import datetime
import re

# ─────────────────────────────────────────
# 🌤️ WEATHER  (Open-Meteo, no key needed)
# ─────────────────────────────────────────
async def get_weather(location: str) -> str:
    try:
        async with httpx.AsyncClient() as client:
            geo = await client.get(
                "https://geocoding-api.open-meteo.com/v1/search",
                params={"name": location, "count": 1}, timeout=10
            )
            geo_data = geo.json()

        if not geo_data.get("results"):
            return f"Could not find location: {location}"

        r = geo_data["results"][0]
        lat, lon = r["latitude"], r["longitude"]
        city, country = r.get("name", location), r.get("country", "")

        async with httpx.AsyncClient() as client:
            w = await client.get("https://api.open-meteo.com/v1/forecast", params={
                "latitude": lat, "longitude": lon,
                "current": "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,apparent_temperature",
                "timezone": "auto"
            }, timeout=10)
            wd = w.json()["current"]

        desc = {
            0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",
            45:"Foggy",51:"Light drizzle",61:"Slight rain",63:"Moderate rain",
            65:"Heavy rain",71:"Slight snow",80:"Rain showers",95:"Thunderstorm"
        }.get(wd["weather_code"], "Mixed conditions")

        return (
            f"📍 {city}, {country}\n"
            f"🌡️ {wd['temperature_2m']}°C (feels like {wd['apparent_temperature']}°C)\n"
            f"☁️ {desc}\n"
            f"💧 Humidity: {wd['relative_humidity_2m']}%\n"
            f"💨 Wind: {wd['wind_speed_10m']} km/h"
        )
    except Exception as e:
        return f"Weather error: {e}"


# ─────────────────────────────────────────
# 🧮 CALCULATOR
# ─────────────────────────────────────────
def calculate(expression: str) -> str:
    try:
        allowed = {k: getattr(math, k) for k in dir(math) if not k.startswith("_")}
        allowed.update({"abs": abs, "round": round, "pow": pow})
        cleaned = re.sub(r'[^0-9+\-*/().%^ a-zA-Z]', '', expression)
        cleaned = cleaned.replace('^', '**')
        result = eval(cleaned, {"__builtins__": {}}, allowed)
        return f"🧮 {expression} = {result}"
    except Exception as e:
        return f"Could not calculate: {expression}. Error: {e}"


# ─────────────────────────────────────────
# 📅 DATE & TIME
# ─────────────────────────────────────────
async def get_datetime(timezone_hint: str = "") -> str:
    try:
        if timezone_hint:
            async with httpx.AsyncClient() as client:
                resp = await client.get(
                    f"https://worldtimeapi.org/api/timezone/{timezone_hint}", timeout=10
                )
                data = resp.json()
            dt = data.get("datetime", "")[:19].replace("T", " ")
            tz = data.get("timezone", timezone_hint)
            return f"🕐 Current time in {tz}: {dt}"
        else:
            now = datetime.datetime.utcnow()
            return (
                f"📅 Date: {now.strftime('%A, %B %d, %Y')}\n"
                f"🕐 UTC Time: {now.strftime('%H:%M:%S')}"
            )
    except Exception:
        now = datetime.datetime.utcnow()
        return (
            f"📅 Date: {now.strftime('%A, %B %d, %Y')}\n"
            f"🕐 UTC Time: {now.strftime('%H:%M:%S')}"
        )


# ─────────────────────────────────────────
# 💱 CURRENCY CONVERTER
# Uses exchangerate-api.com (free, no key, very reliable)
# ─────────────────────────────────────────
async def convert_currency(amount: float, from_cur: str, to_cur: str) -> str:
    from_cur = from_cur.upper().strip()
    to_cur   = to_cur.upper().strip()
    try:
        # Primary: open.er-api.com (free, no key needed)
        url = f"https://open.er-api.com/v6/latest/{from_cur}"
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.get(url)

        if resp.status_code != 200:
            return f"Currency API returned status {resp.status_code}"

        data = resp.json()

        if data.get("result") == "error":
            return f"Currency error: {data.get('error-type', 'unknown error')}"

        rates = data.get("rates", {})
        rate = rates.get(to_cur)

        if rate is None:
            return f"Currency '{to_cur}' not found. Try codes like USD, EUR, INR, GBP, JPY."

        converted = round(amount * rate, 2)
        return (
            f"💱 {amount} {from_cur} = **{converted} {to_cur}**\n"
            f"📈 Exchange rate: 1 {from_cur} = {rate} {to_cur}\n"
            f"🕐 Rates updated: {data.get('time_last_update_utc', 'recently')}"
        )

    except httpx.TimeoutException:
        return "Currency API timed out. Please try again."
    except Exception as e:
        return f"Currency error: {str(e)}"


# ─────────────────────────────────────────
# 📰 NEWS (Google RSS - free, no key, reliable)
# ─────────────────────────────────────────
async def get_news(topic: str = "technology") -> str:
    try:
        import xml.etree.ElementTree as ET
        query = topic.replace(" ", "+")
        url = f"https://news.google.com/rss/search?q={query}&hl=en-US&gl=US&ceid=US:en"

        async with httpx.AsyncClient(timeout=10, follow_redirects=True) as client:
            resp = await client.get(url, headers={"User-Agent": "Mozilla/5.0"})

        root = ET.fromstring(resp.text)
        items = root.findall(".//item")

        if not items:
            return f"No news found for: {topic}"

        lines = [f"📰 Latest news about '{topic}':\n"]
        for i, item in enumerate(items[:5], 1):
            title = item.findtext("title", "No title")
            source = item.findtext("source", "Unknown")
            # Clean up Google News title format "Title - Source"
            if " - " in title:
                title = title.rsplit(" - ", 1)[0]
            lines.append(f"{i}. {title}\n   — {source}")

        return "\n".join(lines)
    except Exception as e:
        return f"News error: {e}"


# ─────────────────────────────────────────
# 📖 WIKIPEDIA SUMMARY
# ─────────────────────────────────────────
async def wikipedia_search(query: str) -> str:
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://en.wikipedia.org/api/rest_v1/page/summary/" + query.replace(" ", "_"),
                timeout=10,
                headers={"User-Agent": "GroqChatBot/1.0"}
            )
            data = resp.json()

        if data.get("type") == "disambiguation":
            return f"'{query}' is ambiguous. Please be more specific."

        title = data.get("title", query)
        extract = data.get("extract", "No summary available.")
        return f"📖 {title}\n\n{extract[:800]}"
    except Exception as e:
        return f"Wikipedia error: {e}"


# ─────────────────────────────────────────
# 🌐 WEB SEARCH (DuckDuckGo)
# ─────────────────────────────────────────
async def web_search(query: str) -> str:
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://api.duckduckgo.com/",
                params={"q": query, "format": "json", "no_html": 1, "skip_disambig": 1},
                timeout=10
            )
            data = resp.json()

        result = data.get("AbstractText") or data.get("Answer", "")
        if not result:
            topics = data.get("RelatedTopics", [])
            texts = [t.get("Text", "") for t in topics if isinstance(t, dict) and t.get("Text")]
            result = "\n".join(texts[:3]) if texts else "No results found."
        return result
    except Exception as e:
        return f"Search error: {e}"


# ─────────────────────────────────────────
# 📄 FILE READER
# ─────────────────────────────────────────
def read_text_file(content: bytes, filename: str) -> str:
    try:
        text = content.decode("utf-8")
        return f"File: {filename}\n\n{text[:3000]}"
    except Exception as e:
        return f"Could not read file: {e}"