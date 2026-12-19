package com.springai.campus_portal.Services;

import com.springai.campus_portal.Modals.Community;
import com.springai.campus_portal.Repository.CommunityRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CommunityService {
    @Autowired
    private CommunityRepo communityRepo;

    public void setCommunity(Community community, String authorEmail) {
        community.setAuthorEmail(authorEmail);
        communityRepo.save(community);
    }

    public List<Community> getCommunity() {
        return communityRepo.findAll();
    }

    public ResponseEntity<String> updateCommunity(Long id, Community updated, String requesterEmail) {
        Optional<Community> opt = communityRepo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Post not found");
        }
        Community existing = opt.get();
        if (existing.getAuthorEmail() == null || !existing.getAuthorEmail().equalsIgnoreCase(requesterEmail)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can only edit your own posts");
        }
        existing.setName(updated.getName());
        existing.setCompany(updated.getCompany());
        existing.setContent(updated.getContent());
        communityRepo.save(existing);
        return ResponseEntity.ok("Community Updated");
    }

    public ResponseEntity<String> deleteCommunity(Long id, String requesterEmail) {
        Optional<Community> opt = communityRepo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Post not found");
        }
        Community existing = opt.get();
        if (existing.getAuthorEmail() == null || !existing.getAuthorEmail().equalsIgnoreCase(requesterEmail)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("You can only delete your own posts");
        }
        communityRepo.deleteById(id);
        return ResponseEntity.ok("Community Deleted");
    }
}
