from collections.abc import AsyncIterator

import httpx
from openai import AsyncOpenAI
from openai.types.chat import (
    ChatCompletionSystemMessageParam,
    ChatCompletionUserMessageParam,
)

from app.config import settings

SYSTEM_PROMPT = (
    "You are a helpful assistant that summarizes help desk support tickets. "
    "Given a ticket title and description, write a concise summary in 2-3 "
    "sentences that captures the customer's issue, the impact, and any next "
    "step or resolution mentioned. Keep it factual and avoid speculation."
)


class LLMService:
    def __init__(self) -> None:
        self._http_client = httpx.AsyncClient(http2=True, timeout=httpx.Timeout(60.0))
        self._client = AsyncOpenAI(
            api_key=settings.LLM_API_KEY,
            base_url=settings.LLM_API_BASE_URL,
            http_client=self._http_client,
        )
        self._model: str | None = None

    async def aclose(self) -> None:
        await self._client.close()

    async def _resolve_model(self) -> str:
        model = self._model
        if model is None:
            models = await self._client.models.list()
            if not models.data:
                raise RuntimeError("LLM API exposes no models.")
            model = models.data[0].id
            self._model = model
        return model

    async def stream_summary(self, title: str, description: str) -> AsyncIterator[str]:
        model = await self._resolve_model()
        user_message = (
            f"Ticket title: {title}\n\n"
            f"Ticket description:\n{description}\n\n"
            "Write the summary now."
        )

        stream = await self._client.chat.completions.create(
            model=model,
            stream=True,
            messages=[
                ChatCompletionSystemMessageParam(role="system", content=SYSTEM_PROMPT),
                ChatCompletionUserMessageParam(role="user", content=user_message),
            ],
            extra_body={"chat_template_kwargs": {"enable_thinking": False}},
        )

        async for chunk in stream:
            if not chunk.choices:
                continue
            delta = chunk.choices[0].delta
            text = delta.content or (delta.model_extra or {}).get("reasoning_content")
            if text:
                yield text
