import requests

url = "https://api.github.com/users/octocat"

resp = requests.get(url, timeout=10)

print(resp.status_code)

dados = resp.json()

print(f"Usuário: {dados['login']}")

print(f"Respositorios públicos: {dados['public_repos']}")

if resp.status_code == 200:
    print("Posistivo")
elif resp.status_code == 404:
    print("Não Encontrado")
elif resp.status_code == 401:
    print("Sem autorização (401): falta de chave de API")
elif resp.status_code == 429:
    print("Muitas Requisições (429): Espere um pouco")
else:
    print(f"Outro status: {resp.status_code}")

try:
    resp = requests.get(url, timeout=10)

except requests.exceptions.RequestException as erro:
    
    raise SystemExit(f"Erro: {erro} consulte um técnico")