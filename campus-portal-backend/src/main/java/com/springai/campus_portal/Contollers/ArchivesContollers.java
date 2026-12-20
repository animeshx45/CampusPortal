package com.springai.campus_portal.Contollers;
import com.springai.campus_portal.Modals.EventsArchives;
import com.springai.campus_portal.Modals.PlacmentDrivesArchives;
import com.springai.campus_portal.Services.EventArchiveService;
import com.springai.campus_portal.Services.PlacmentDriveArchiveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
@RestController
@CrossOrigin(origins = {"https://campusportal.me", "https://www.campusportal.me", "https://campusportal-sandy.vercel.app", "http://localhost:5173"})
public class ArchivesContollers {
    @Autowired
    private EventArchiveService eventArchiveService;
    @Autowired
    private PlacmentDriveArchiveService placmentDriveArchiveService;

    @GetMapping("/api/archives/events")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public List<EventsArchives> getArchives() {
        return eventArchiveService.getArchive();
    }

    @GetMapping("/api/archives/placements")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public List<PlacmentDrivesArchives> getArchivesPlacment() {
        return placmentDriveArchiveService.getArchivePlacment();
    }
}
