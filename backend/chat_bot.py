
import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()


class ChatBot:

    def __init__(self):
        self.model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
            raise ValueError("GROQ_API_KEY is missing from .env")

        self.llm = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )

        self.system_message = {
            "role": "system",
            "content": (
                "You are Neon, a helpful AI assistant. "
                "Introduce yourself naturally in your first response. "
                "Give clear, accurate and useful answers. "
                "Use Markdown formatting when appropriate. "
                "Use headings, bullet points and code blocks "
                "to make technical explanations readable. "
                "Avoid unnecessary long answers."
            )
        }

        self.messages = [self.system_message]

        # Cumulative token usage
        self.total_tokens = 0
        self.input_tokens = 0
        self.output_tokens = 0

        # Latest main chat completion usage
        self.last_input_tokens = 0
        self.last_output_tokens = 0
        self.last_total_tokens = 0

        self.iteration = 0

    def update_usage(self, usage):
        """Add API token usage to cumulative counters."""

        if usage is None:
            return

        prompt = usage.prompt_tokens or 0
        completion = usage.completion_tokens or 0
        total = usage.total_tokens or (prompt + completion)

        self.input_tokens += prompt
        self.output_tokens += completion
        self.total_tokens += total

    def trim_messages(self, max_number=20):
        """Keep recent conversation messages."""

        system_messages = [
            msg for msg in self.messages
            if msg["role"] == "system"
        ]

        other_messages = [
            msg for msg in self.messages
            if msg["role"] != "system"
        ]

        if len(other_messages) <= max_number:
            return

        recent_messages = other_messages[-max_number:]

        # Avoid starting with an assistant message.
        while recent_messages and recent_messages[0]["role"] != "user":
            recent_messages.pop(0)

        self.messages = system_messages + recent_messages

    def summarize_messages(self):
        """Summarize older conversation context every five messages."""

        if self.iteration % 5 != 0:
            return

        other_messages = [
            msg for msg in self.messages
            if msg["role"] != "system"
        ]

        if len(other_messages) <= 4:
            return

        old_messages = other_messages[:-4]
        recent_messages = other_messages[-4:]

        try:
            response = self.llm.chat.completions.create(
                model=self.model,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "Summarize this conversation. Preserve "
                            "important facts, preferences and context "
                            "needed to answer future messages. "
                            "Be concise."
                        )
                    },
                    *old_messages
                ],
                stream=False
            )

            summary = response.choices[0].message.content

            self.update_usage(response.usage)

            if summary:
                # Keep one main system instruction and one summary.
                self.messages = [
                    self.system_message,
                    {
                        "role": "system",
                        "content": (
                            "Previous conversation summary:\n" + summary
                        )
                    },
                    *recent_messages
                ]

        except Exception as error:
            # A summarization failure should not break the chat.
            print("Summarization warning:", str(error))

    def bot(self, message):

        if not message or not message.strip():
            raise ValueError("Message cannot be empty.")

        message = message.strip()

        self.iteration += 1
        self.messages.append({
            "role": "user",
            "content": message
        })

        try:
            response = self.llm.chat.completions.create(
                model=self.model,
                messages=self.messages,
                stream=False
            )

            response_text = response.choices[0].message.content

            if not response_text:
                raise RuntimeError("Groq returned an empty response.")

            # Track latest response usage.
            usage = response.usage

            self.last_input_tokens = (
                usage.prompt_tokens or 0 if usage else 0
            )
            self.last_output_tokens = (
                usage.completion_tokens or 0 if usage else 0
            )
            self.last_total_tokens = (
                usage.total_tokens or 0 if usage else 0
            )

            # Track cumulative usage.
            self.update_usage(usage)

            self.messages.append({
                "role": "assistant",
                "content": response_text
            })

            self.summarize_messages()
            self.trim_messages(max_number=20)

            return response_text

        except Exception:
            if self.messages and self.messages[-1]["role"] == "user":
                self.messages.pop()

            self.iteration -= 1
            raise

    def report(self):
        """Return cumulative and latest token statistics."""

        return {
            "input_tokens": self.input_tokens,
            "output_tokens": self.output_tokens,
            "total_tokens": self.total_tokens,
            "last_input_tokens": self.last_input_tokens,
            "last_output_tokens": self.last_output_tokens,
            "last_total_tokens": self.last_total_tokens
        }

    def reset(self):
        """Reset conversation and token statistics."""

        self.messages = [self.system_message]

        self.total_tokens = 0
        self.input_tokens = 0
        self.output_tokens = 0

        self.last_input_tokens = 0
        self.last_output_tokens = 0
        self.last_total_tokens = 0

        self.iteration = 0

        return "Conversation reset successfully."


if __name__ == "__main__":

    chatbot = ChatBot()

    print("NEON AI is ready. Type 'q' to exit.")

    while True:
        user_input = input("\nYou: ").strip()

        if user_input.lower() == "q":
            break

        try:
            print("\nNeon:", chatbot.bot(user_input))
            print("\nToken usage:", chatbot.report())

        except Exception as error:
            print("Error:", str(error))
