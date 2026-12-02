import os 
import asyncio
from pathlib import Path                                #Gestão das pastas do projeto
from typing import Annotated                            #anexa os meta-dados
from dotenv import load_dotenv                          #Comunicação com as chaves do .env
from agent_framework import tool, Agent                 #Transforma uma função de do Python em um a toolkit para um agente de AI
from agent_framework.foundry import FoundryChatClient   #Pega o a função de chat do foundry.
from azure.identity import AzureCliCredential           #Autenticação automática no projeto.

from pydantic import Field #
load_dotenv()

@tool(approval_mode="never_require")
def submit_claim(
    to: Annotated[str, Field(description="Para quem enviar o e-mail")],
    subject: Annotated[str, Field(description="O assunto do e-mail")],
    body: Annotated[str, Field(description=" o corpo do email.")]
):
    print("\nPara:",to)
    print("Assunto",subject)
    print(body, "\n")

async def main():
    os.system("cls" if os.name == "nt" else "clear")
    script_dir = Path(__file__).parent

    file_path = script_dir / "data.txt"
    with file_path.open("r", encoding="utf-8") as file:
        data = file.read() + "\n"

    user_prompt = input(
        f"aqui estÂo od dados de despesas do seu arquivo: \n\n{data}\n\nO que você gostaria que eu fizesse com ele?\n\n"
    )
 
    await process_expenses_data(user_prompt, data)

async def process_expenses_data(prompt, expenses_data):
        # Cria o objeto 'client' que estabelece a ponte de comunicação com o Microsoft Foundry:
    client = FoundryChatClient(
        # Lê do '.env' o endpoint do projeto (terminado em /api/projects/...).
    project_endpoint=os.getenv("PROJECT_ENDPOINT"),
        # Lê do '.env' o nome da implantação do modelo criado no portal (no nosso caso, "gpt-5").
    model=os.getenv("MODEL_DEPLOYMENT_NAME"),
        # Entrega a credencial ativa do Azure CLI ('az login') para autorizar o uso do recurso.
    credential=AzureCliCredential(),
    )
    
    async with(
        Agent(
            client=client,
            name="AgenteReembolso",
            instruction="""Você é um assistente de IA para solicitação de reembolso de despesas.
            Responda sempre em português do Brasil.
            Quando o usuário solicitar, crie um pedido de reembolso e use a função disponível para enviar um e-mail para reembolso@contoso.com com o assunto 'Solicitação de Reembolso' e um corpo contendo os itens discriminados e o valor total.
            Depois, confirme ao usuário que o envio foi feito. Não peça mais informações ao usuário, use apenas os dados fornecidos.""",
            tools=[submit_claim],
        ) as agent,
    ):
  
  # O bloco 'try / except' protege o código contra falhas de rede, erro 404 ou falta de cota,
        # evitando que o programa quebre com uma tela vermelha gigante sem explicação.
        try:
            # Monta uma lista contendo a mensagem final enviada ao agente: junta o comando digitado
            # pelo usuário com o conteúdo lido do arquivo 'data.txt'.
            prompt_messages = [f"{prompt}: {expenses_data}"]

            # O comando 'await agent.run(prompt_messages)' dispara todo o ciclo inteligente:
            # 1. Envia as instruções, a lista de ferramentas e a mensagem para o gpt-5 na Azure;
            # 2. O gpt-5 interpreta os dados, soma os valores e solicita a execução de 'submit_claim';
            # 3. O Agent Framework roda 'submit_claim' localmente (imprimindo Para/Assunto/Corpo);
            # 4. O gpt-5 recebe a confirmação de que a função rodou e redige a resposta final em 'response'.
            response = await agent.run(prompt_messages)

            # Exibe no terminal a mensagem final de confirmação escrita pelo agente.
            print(f"\n# Agente:\n{response}")
        except Exception as e:
            # Caso ocorra qualquer erro durante a chamada na nuvem, exibe a mensagem do erro no terminal.
            print(e)