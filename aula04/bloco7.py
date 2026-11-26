import requests

url = "https://jsonplaceholder.typicode.com/posts"

param = {"useId": 1}
resp = requests.get(url, params=param, timeout=10)

print(resp.status_code)

posts = resp.json()

print(f"Recebi {len(posts)} posts")

print(posts[0]["title"])

import os
from dotenv import load_dotenv

load_dotenv()

chave = os.getenv("MINHA_CHAVE", "chave de teste")

cabecalhos = {
    "Authorization": f"Bearer {chave}",
    "Content-Type": "application/json"
}

corpo = {"title": "Meu primeiro POST", "body": "Olá, API!", "userId": 1}

resp = requests.post(url, json=corpo, headers=cabecalhos, timeout=10)

print(resp.status_code)
print(resp.json())

