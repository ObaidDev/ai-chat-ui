// app/page.tsx
"use client";

import { AssistantRuntimeProvider ,useLocalRuntime } from "@assistant-ui/react";
import { Thread } from "@/components/assistant-ui/thread";

const MyAssistant = () => {
  const runtime = useLocalRuntime({
    async run({ messages, abortSignal }) {
      try {
        const response = await fetch("http://localhost:8080/content/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: messages.map(msg => ({
              role: msg.role,
              content: msg.content.map(part => 
                part.type === "text" ? part.text : ""
              ).join("")
            }))
          }),
          signal: abortSignal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Return in the format assistant-ui expects
        return {
          content: [{ type: "text", text: data.content }]
        };
      } catch (error) {
        console.error("Error calling LangChain4j backend:", error);
        throw error;
      }
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="h-screen">
        <Thread />
      </div>
    </AssistantRuntimeProvider>
  );
};

export default MyAssistant;