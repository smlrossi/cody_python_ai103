from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient

ENDPOINT = "https://rafaelasabiao103-04-resource.services.ai.azure.com/api/projects/rafaelasabiao103-04"
DEPLOYMENT = "gpt-6-luna"

try:
    project = AIProjectClient(endpoint=ENDPOINT, credential=DefaultAzureCredential())
    openai = project.get_openai_client()
    resposta = openai.responses.create(model=DEPLOYMENT, input="Say hello in one short sentence.")
    print("FUNCIONOU:", resposta.output_text)
except Exception as erro:
    print("FALHOU:", type(erro).__name__)
    print(str(erro)[:400])