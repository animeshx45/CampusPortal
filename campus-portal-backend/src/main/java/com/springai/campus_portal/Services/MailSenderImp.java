package com.springai.campus_portal.Services;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class MailSenderImp implements MailService{
    @Autowired
    private JavaMailSender javaMailSender;
    @Override
    @Async
    public void sendMail(String to, String subject, String body) {
        try {
            MimeMessage mimeMessage = javaMailSender.createMimeMessage();
            MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage,true);
            mimeMessageHelper.setTo(to);
            mimeMessageHelper.setSubject(subject);
            mimeMessageHelper.setText(body);
            mimeMessageHelper.setFrom(new InternetAddress("rajuranjanxbkj@gmail.com","CampusPortal"));
            javaMailSender.send(mimeMessage);
        }
        catch (Exception exception){
            log.error(String.valueOf(exception.getCause()));
        }
    }
}
