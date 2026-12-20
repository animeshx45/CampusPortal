package com.springai.campus_portal.Services;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.springai.campus_portal.Modals.Users;
import com.springai.campus_portal.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryService {
    @Autowired
    private UserRepo userRepo;
    private final Cloudinary cloudinary;
    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }
    public String uploadImage(MultipartFile file, Authentication authentication) throws IOException {
        String email = authentication.getName();
        Users users = userRepo.findByEmailIgnoreCase(email);
        if (users == null || file.isEmpty() || file.getContentType() == null){
            return null;
        }
        Map result = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap());
        String secureUrl = result.get("secure_url").toString();
        users.setProfilePictureUrl(secureUrl);
        userRepo.save(users);
        return secureUrl;
    }
}