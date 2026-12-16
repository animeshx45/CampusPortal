package com.springai.campus_portal.Services;

import com.springai.campus_portal.Modals.PlacmentDrivesArchives;
import com.springai.campus_portal.Modals.TPcell;
import com.springai.campus_portal.Repository.PlacmentDriveArchiveRepo;
import com.springai.campus_portal.Repository.TPcellRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class PlacmentDriveArchiveService {
    @Autowired
    private PlacmentDriveArchiveRepo placmentDriveArchiveRepo;
    @Autowired
    private TPcellRepo tPcellRepo;
    @Scheduled(cron = "0 0 0 * * ?")
    public void getArchives(){
        List<TPcell> tPcell = tPcellRepo.findAll();
       for(TPcell cells : tPcell){
           LocalDate date = LocalDate.now();
           if (cells.getDeadline().isBefore(date.atStartOfDay())) {
               PlacmentDrivesArchives archive = new PlacmentDrivesArchives();
               archive.setCompanyName(cells.getCompanyName());
               archive.setJobRole(cells.getJobRole());
               archive.setPackageLpa(cells.getPackageLpa());
               archive.setDeadline(cells.getDeadline());
               archive.setApplyLink(cells.getApplyLink());
               archive.setCompanyPosterUrl(cells.getCompanyPosterUrl());
               archive.setAllowedBranches(cells.getAllowedBranches());
               archive.setMinCgpa(cells.getMinCgpa());
               archive.setPostedBy(cells.getPostedBy());
               placmentDriveArchiveRepo.save(archive);
               tPcellRepo.delete(cells);
           }
       }
    }
    @Cacheable(value = "PlacementDrivesArchives")
    public List<PlacmentDrivesArchives> getArchivePlacment() {
        return placmentDriveArchiveRepo.findAll();
    }
}
