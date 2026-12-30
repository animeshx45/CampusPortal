package com.springai.campus_portal.Contollers;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.memory.MessageWindowChatMemory;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@RestController
@CrossOrigin(origins = {"https://campusportal.me", "https://www.campusportal.me", "https://campusportal-sandy.vercel.app", "http://localhost:5173"})
public class ChatControllers {
    private final Cloudinary cloudinary;

    ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
    private final ChatClient chatClient;

    public ChatControllers(Cloudinary cloudinary, ChatClient.Builder builder) {
        this.cloudinary = cloudinary;
        this.chatClient = builder
                .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
                .build();
    }
    @GetMapping("/api/ai/{chat}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<String> getResponse(@PathVariable String chat){
        ChatResponse chatResponse = chatClient.prompt(chat).call().chatResponse();
        assert chatResponse != null;
        String response = chatResponse.getResult().getOutput().getText();
        return ResponseEntity.ok(response);
    }
    @PostMapping("/api/resumeAnalyser")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<String> getResponse(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("Please upload a PDF resume file.");
        }
        String filename = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        String resumeText;
        if (filename.endsWith(".pdf") || "application/pdf".equalsIgnoreCase(file.getContentType())) {
            try (PDDocument document = Loader.loadPDF(file.getBytes())) {
                resumeText = new PDFTextStripper().getText(document).trim();
            }
        } else if (filename.endsWith(".txt")) {
            resumeText = new String(file.getBytes()).trim();
        } else {
            return ResponseEntity.badRequest().body("Please upload a text-based PDF resume (.pdf) so the AI can read it.");
        }
        if (resumeText.isBlank()) {
            return ResponseEntity.badRequest().body("Could not extract text from this PDF. Please upload a text-based PDF (not a scanned image).");
        }
        cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap("resource_type", "auto"));
        String truncatedText = resumeText.length() > 12000 ? resumeText.substring(0, 12000) : resumeText;
        ChatResponse response = chatClient.prompt(
                "Analyze this student resume and give a clear, structured report covering: "
                        + "1) Key Strengths, 2) Areas for Improvement & Missing Details, "
                        + "3) ATS & Formatting Tips, and 4) 2-3 Concrete Bullet Point Improvements. "
                        + "Keep it concise, practical, and balanced (not too short, not too long).\n\n"
                        + "Resume Content:\n" + truncatedText
        ).call().chatResponse();
        String ans = response.getResult().getOutput().getText();
        return ResponseEntity.ok(ans);
    }
}
