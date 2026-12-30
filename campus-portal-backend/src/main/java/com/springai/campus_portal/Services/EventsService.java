package com.springai.campus_portal.Services;
import com.springai.campus_portal.Modals.Events;
import com.springai.campus_portal.Modals.Users;
import com.springai.campus_portal.Repository.EventsRepo;
import com.springai.campus_portal.Repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class EventsService {
    @Autowired
    private SSEService sseService;
    @Autowired
    private UserRepo userRepo;
    @Autowired
    private MailService mailService;
    @Autowired
    private EventsRepo eventsRepo;
    @Cacheable(value = "EventsByCategory", key = "#category")
    public List<Events> getEvents(String category) {
        System.out.println("Fetching Clubs From Database");
        return eventsRepo.findByCategoryContaining(category);
    }
    @CacheEvict(value = {"Events", "EventsByCategory", "EventsSearch"}, allEntries = true)
    public String addEvents(Events events) {
        if (eventsRepo.existsByName(events.getName())){
            return "Event Already Added";
        }
        else{
            eventsRepo.save(events);
        }
        ResponseEntity.ok().body("Events Added Sccussfully");
        List<Users> users = userRepo.findAll();
        for(Users users1 : users) {
            mailService.sendMail(
                    users1.getEmail(),
                    "Upcoming Event: " + events.getName(),
                    "Hello Student,\n\n" +
                            "A new event has been announced.\n\n" +
                            "📅 Event: " + events.getName() + "\n" +
                            "🏢 Organized By: " + events.getClub().getName() + "\n" +
                            "📍 Venue: " + events.getVenue() + "\n" +
                            "🕒 Date & Time: " + events.getEventDate() + "\n\n" +
                            "For Registration please visit CampusPortal.\n\n" +
                            "Regards,\n" +
                            events.getClub().getName());
        }
        sseService.sendNotification("New Events Announced");
        return "All good";
    }
    @CacheEvict(value = {"Events", "EventsByCategory", "EventsSearch"}, allEntries = true)
    public Events updateEvents(Long id,Events events) {
        return eventsRepo.save(events);
    }
    @CacheEvict(value = {"Events", "EventsByCategory", "EventsSearch"}, allEntries = true)
    public void deleteEvents(Long id) {
        eventsRepo.deleteById(id);
    }
    @Cacheable(value = "Events")
    public List<Events> getallEvents() {
        return eventsRepo.findAll();
    }
    @Cacheable(value = "EventsSearch", key = "#keyword")
    public List<Events> search(String keyword) {
        return eventsRepo.findByNameContainingIgnoreCase(keyword);
    }
}
