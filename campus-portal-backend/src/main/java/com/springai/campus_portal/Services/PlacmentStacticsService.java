package com.springai.campus_portal.Services;
import com.springai.campus_portal.Modals.PlacementsStactics;
import com.springai.campus_portal.Repository.PlacmentStacticsRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class PlacmentStacticsService {
    @Autowired
    private SSEService sseService;
    @Autowired
    public PlacmentStacticsRepo placmentStacticsRepo;
    @CacheEvict(value = "Stactics",allEntries = true)
    public PlacementsStactics addplacmentStactics(PlacementsStactics placementsStactics) {
        sseService.sendNotification("Placment Stacticts Updated");
        return placmentStacticsRepo.save(placementsStactics);
    }
    @Cacheable(value = "Stactics")
    public List<PlacementsStactics> getplacmentStactics() {
        return placmentStacticsRepo.findAll();
    }
    @CacheEvict(value = "Stactics", allEntries = true)
    public PlacementsStactics updateplacmentStactics(Long id ,PlacementsStactics placmentstactics) {
        Optional<PlacementsStactics> pp = placmentStacticsRepo.findById(id);
        PlacementsStactics pp1 = pp.get();
        pp1.setCompanyName(placmentstactics.getCompanyName());
        pp1.setJobRole(placmentstactics.getJobRole());
        pp1.setPackageLpa(placmentstactics.getPackageLpa());
        pp1.setStudentsSelected(placmentstactics.getStudentsSelected());
        placmentStacticsRepo.save(pp1);
        return pp1;
    }
    @CacheEvict(value = "Stactics", allEntries = true)
    public void deleteplacmentStactics(Long id) {
        placmentStacticsRepo.deleteById(id);
    }
}
