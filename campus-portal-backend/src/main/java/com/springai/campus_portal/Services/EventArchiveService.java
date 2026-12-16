package com.springai.campus_portal.Services;
import com.springai.campus_portal.Modals.Events;
import com.springai.campus_portal.Modals.EventsArchives;
import com.springai.campus_portal.Modals.PlacmentDrivesArchives;
import com.springai.campus_portal.Repository.EventsArchivRepo;
import com.springai.campus_portal.Repository.EventsRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpEntity;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class EventArchiveService {
    @Autowired
    private EventsRepo eventsRepo;
    @Autowired
    private EventsArchivRepo eventsArchivRepo;
    @Scheduled(cron = "0 0 0 * * ?")
    public void addArchives(){
        List<Events> eventsList = eventsRepo.findAll();
        LocalDate date = LocalDate.now();
        for(Events events : eventsList){
            if (events.getEventDate().isBefore(date.atStartOfDay())){
                EventsArchives eventsArchives = new EventsArchives();
                eventsArchives.setName(events.getName());
                eventsArchives.setDescription(events.getDescription());
                eventsArchives.setEventDate(events.getEventDate());
                eventsArchives.setCategory(events.getCategory());
                eventsArchives.setClub(events.getClub());
                eventsArchives.setPosterUrl(events.getPosterUrl());
                eventsArchives.setRegistrationLink(events.getRegistrationLink());
                eventsArchives.setVenue(events.getVenue());
                eventsArchivRepo.save(eventsArchives);
                eventsRepo.deleteById(events.getId());
            }
        }
    }
    @Cacheable(value = "EventsArchives")
    public List<EventsArchives> getArchive() {
        return eventsArchivRepo.findAll();
    }
}
