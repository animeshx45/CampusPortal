package com.springai.campus_portal.Services;
import com.springai.campus_portal.Modals.TPcell;
import com.springai.campus_portal.Modals.Users;
import com.springai.campus_portal.Repository.TPcellRepo;
import com.springai.campus_portal.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
@Service
public class TPcellService {
    @Autowired
    private SSEService sseService;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private MailService mailService;
    @Autowired
    private TPcellRepo tPcellRepo;
    @Cacheable(value = "TNPList")
    public List<TPcell> getCompaniesList() {
        return tPcellRepo.findAll();
    }
    @CacheEvict(value = {"TNPList", "TNP"}, allEntries = true)
    public void addCompanies(TPcell tPcell) {
        tPcellRepo.save(tPcell);
        List<Users> users = userRepo.findAll();
        for(Users users1: users){
            mailService.sendMail(users1.getEmail(),"Campus Placement Drive Alert - "+tPcell.getCompanyName(),"Dear Student,\n" +
                    "\n" +
                    "A new placement drive has been added.\n" +
                    "\n" +
                    "\uD83D\uDCCC Company: " +tPcell.getCompanyName()+"\n"+
                    "\uD83D\uDCCC Role: " +tPcell.getJobRole()+"\n"+
                    "\uD83D\uDCCC Package: " +tPcell.getPackageLpa()+"\n"+
                    "\uD83D\uDCCC Deadline: " +tPcell.getDeadline()+"\n"+
                    "For More Details Checkout CampusPortal"+
                    "\n" +
                    "Regards,  \n" +
                    "Training & Placement Cell");
        };
        sseService.sendNotification("New Placement Drive Added");
    }
    @CacheEvict(value = {"TNPList", "TNP"}, allEntries = true)
    public TPcell update(TPcell tPcell, Long id) {
        Optional<TPcell> existingCell = tPcellRepo.findById(id);
        TPcell cell1 = existingCell.get();
        cell1.setId(id);
        cell1.setCompanyName(tPcell.getCompanyName());
        cell1.setAllowedBranches(tPcell.getAllowedBranches());
        cell1.setApplyLink(tPcell.getApplyLink());
        cell1.setCompanyPosterUrl(tPcell.getCompanyPosterUrl());
        cell1.setDeadline(tPcell.getDeadline());
        cell1.setJobRole(tPcell.getJobRole());
        cell1.setMinCgpa(tPcell.getMinCgpa());
        cell1.setPackageLpa(tPcell.getPackageLpa());
        tPcellRepo.save(cell1);
        return cell1;
    }
    @CacheEvict(value = {"TNPList", "TNP"}, allEntries = true)
    public void deleteCompanies(Long id) {
        tPcellRepo.deleteById(id);
    }
    @Cacheable(value = "TNP",key = "#keyword")
    public List<TPcell> search(String keyword) {
        return tPcellRepo.findByCompanyNameContainingIgnoreCase(keyword);
    }
}
