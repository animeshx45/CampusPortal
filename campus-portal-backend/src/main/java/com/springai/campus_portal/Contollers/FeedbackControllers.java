package com.springai.campus_portal.Contollers;
import com.springai.campus_portal.Modals.Users;
import com.springai.campus_portal.Services.MailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = {"https://campusportal.me", "https://www.campusportal.me", "https://campusportal-sandy.vercel.app", "http://localhost:5173"})
public class FeedbackControllers {
    @Autowired
    private MailService  mailService;;
    @PostMapping("/feedback/{message}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<String>  feedback(@PathVariable("message") String message, @RequestBody Users users ){
        mailService.sendMail("rajuranjanxbkj@gmail.com","Feedback",message +"\n"+users.getName()+"\n"+users.getEmail());
        return ResponseEntity.ok("Feedback Successful");
    }
}
