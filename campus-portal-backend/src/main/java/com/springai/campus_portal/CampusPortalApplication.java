package com.springai.campus_portal;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import com.cloudinary.*;
import com.cloudinary.utils.ObjectUtils;
import io.github.cdimascio.dotenv.Dotenv;

import java.util.Map;

@SpringBootApplication
@EnableCaching
@EnableAsync
@EnableScheduling
public class CampusPortalApplication {
    public static void main(String[] args) {
        SpringApplication.run(CampusPortalApplication.class, args);
        System.out.println("Server is Running.....");
    }

}
