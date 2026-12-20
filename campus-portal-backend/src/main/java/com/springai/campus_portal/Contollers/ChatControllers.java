package com.springai.campus_portal.Contollers;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = {"https://campusportal.me", "https://www.campusportal.me", "https://campusportal-sandy.vercel.app", "http://localhost:5173"})
public class ChatControllers {

    ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
    private final ChatClient chatClient;

    public ChatControllers(ChatClient.Builder builder) {
        this.chatClient = builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }

    @GetMapping("/api/ai/{chat}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<String> getResponse(@PathVariable String chat){
        ChatResponse chatResponse = chatClient.prompt(chat).call().chatResponse();
        String response = chatResponse.getResult().getOutput().getText();
        return ResponseEntity.ok(response);
    }
}
