package com.springai.campus_portal.Services;
import com.springai.campus_portal.Modals.Clubs;
import com.springai.campus_portal.Repository.ClubsRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class ClubsService {
    @Autowired
    private SSEService sseService;
    @Autowired
    private ClubsRepo clubsRepo;
    @CacheEvict(value = {"Clubs", "ClubsSearch"}, allEntries = true)
    public Clubs addClubs(Clubs clubs) {
        Clubs clubsadded = clubsRepo.save(clubs);
        sseService.sendNotification("New Club Added");
        return clubsadded;
    }
    @Cacheable(value = "Clubs")
    public List<Clubs> getClubs() {
        return clubsRepo.findAll();
    }
    @Cacheable(value = "ClubsSearch",key = "#keyword")
    public List<Clubs> search(String keyword) {
        return clubsRepo.findByNameContainingIgnoreCase(keyword);
    }
    @CacheEvict(value = {"Clubs", "ClubsSearch"}, allEntries = true)
    public void delete(Clubs clubs) {
        clubsRepo.deleteById(clubs.getId());
    }
}
