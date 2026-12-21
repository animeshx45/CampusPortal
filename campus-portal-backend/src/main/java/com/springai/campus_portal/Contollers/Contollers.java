package com.springai.campus_portal.Contollers;
import com.springai.campus_portal.Modals.*;
import com.springai.campus_portal.Services.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
@RestController
@CrossOrigin(origins = {"https://campusportal.me", "https://www.campusportal.me", "https://campusportal-sandy.vercel.app", "http://localhost:5173"})
public class Contollers {
    @Autowired
    private AcdemicCalenderService acdemicCalenderService;
    @Autowired
    private CloudinaryService cloudinaryService;
    @Autowired
    CommunityService communityService;
    @Autowired
    private SSEService sseService;
    @Autowired
    OTPService otpService;
    @Autowired
    private PlacmentStacticsService placmentStacticsService;
    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private JWTService jwtService;
    @Autowired
    private UsersService usersService;
    @Autowired
    private ClubsService clubsService;
    @Autowired
    private EventsService eventsService;
    @Autowired
    private TPcellService tPcellService;
    @PostMapping("/api/auth/register")
    public ResponseEntity<?> register(@RequestBody Users users){
        return usersService.register(users);
    }
    @PostMapping("/api/auth/login")
    public String getlogin(@RequestBody Users users){
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(users.getEmail().trim(), users.getPassword())
        );
        return jwtService.genereteTokens(auth.getName());
    }
    @DeleteMapping("/api/clubs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteClubs(@RequestBody Clubs clubs){
        clubsService.delete(clubs);
        return ResponseEntity.ok().body("Deleted");
    }
    @PostMapping("/api/clubs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Clubs> addClubs(@RequestBody Clubs clubs){
        return ResponseEntity.ok().body(clubsService.addClubs(clubs));
    }
    @GetMapping("/api/clubs")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<Clubs>> getClubs(){
        return ResponseEntity.ok().body(clubsService.getClubs());
    }
    @GetMapping("/api/events/{category}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<Events>> getEvents(@PathVariable String category){
        return ResponseEntity.ok().body(eventsService.getEvents(category));
    }
    @GetMapping("/api/events")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<Events>> getallEvents(){
        return ResponseEntity.ok().body(eventsService.getallEvents());
    }
    @PostMapping("/api/events")
    @PreAuthorize("hasAnyRole('CLUB_COORDINATOR','ADMIN')")
    public ResponseEntity<String> addEvents(@RequestBody Events events){
        return ResponseEntity.ok().body(eventsService.addEvents(events));
    }
    @PutMapping("/api/events/{id}")
    @PreAuthorize("hasAnyRole('CLUB_COORDINATOR','ADMIN')")
    public ResponseEntity<Events> updateEvents(@PathVariable Long id,@RequestBody Events events){
        return ResponseEntity.ok().body(eventsService.updateEvents(id,events));
    }
    @DeleteMapping("/api/events/{id}")
    @PreAuthorize("hasAnyRole('CLUB_COORDINATOR','ADMIN')")
    public ResponseEntity<String> deleteEvents(@PathVariable Long id){
        eventsService.deleteEvents(id);
        return ResponseEntity.ok().body("Deleted");
    }
    @GetMapping("/api/companies")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<TPcell>> getCompaniesList(){
        return ResponseEntity.ok().body(tPcellService.getCompaniesList());
    }
    @PostMapping("/api/companies")
    @PreAuthorize("hasRole('TNP')")
    public ResponseEntity<String> addCompanies(@RequestBody TPcell tPcell){
        tPcellService.addCompanies(tPcell);
        return ResponseEntity.ok().body("Companies Added");
    }
    @PutMapping("/api/companies/{id}")
    @PreAuthorize("hasRole('TNP')")
    public ResponseEntity<TPcell> updateCompanies(@RequestBody TPcell tPcell,@PathVariable Long id){
        return ResponseEntity.ok().body(tPcellService.update(tPcell,id));
    }
    @DeleteMapping("/api/companies/{id}")
    @PreAuthorize("hasAnyRole('TNP','ADMIN')")
    public ResponseEntity<String> deleteCompanies(@PathVariable Long id){
        tPcellService.deleteCompanies(id);
        return ResponseEntity.ok().body("Companies Deleted");
    }
    @PutMapping("/api/auth/profile")
    @PreAuthorize("hasAnyRole('STUDENT')")
    public ResponseEntity<Users> updateProfil(@RequestBody Users users){
        return usersService.updateProfil(users);
    }
    @PostMapping("/api/auth/change-password/{password}/{newpassword}")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN')")
    public ResponseEntity<String> passwordUpdate(@RequestBody Users users,@PathVariable String password,@PathVariable String newpassword){
        return usersService.updatePassword(users,password,newpassword);
    }
    @GetMapping("/api/auth/me")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<?> getProfile(Authentication authentication){
        return usersService.getProfil(authentication.getName());
    }
    @GetMapping("/api/search/events/{keyword}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<Events>> search(@PathVariable String keyword){
        return  ResponseEntity.ok().body(eventsService.search(keyword));
    }
    @GetMapping("/api/search/companies/{keyword}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<TPcell>> search1(@PathVariable String keyword){
        return ResponseEntity.ok().body(tPcellService.search(keyword));
    }
    @GetMapping("/api/search/Clubs/{keyword}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','STUDENT','ADMIN')")
    public ResponseEntity<List<Clubs>> search2(@PathVariable String keyword){
        return ResponseEntity.ok().body(clubsService.search(keyword));
    }
    @PostMapping("/api/placement-stats")
    @PreAuthorize("hasAnyRole('TNP','ADMIN')")
    public ResponseEntity<PlacementsStactics> addStactics(@RequestBody PlacementsStactics placementsStactics){
        return  ResponseEntity.ok().body(placmentStacticsService.addplacmentStactics(placementsStactics));
    }
    @GetMapping("/api/placement-stats")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<List<PlacementsStactics>> getStactics(){
        return  ResponseEntity.ok().body(placmentStacticsService.getplacmentStactics());
    }
    @PutMapping("/api/placement-stats/{id}")
    @PreAuthorize("hasAnyRole('TNP','ADMIN')")
    public ResponseEntity<PlacementsStactics> updateStactics(@PathVariable Long id,@RequestBody PlacementsStactics placementsStactics){
        return  ResponseEntity.ok().body(placmentStacticsService.updateplacmentStactics(id,placementsStactics));
    }
    @DeleteMapping("/api/placement-stats/{id}")
    @PreAuthorize("hasAnyRole('TNP','ADMIN')")
    public ResponseEntity<String> deleteStactics(@PathVariable Long id){
        placmentStacticsService.deleteplacmentStactics(id);
        return ResponseEntity.ok().body("Deleted Scuccus");
    }
    @PostMapping("/api/auth/sendOtp/{email}")
    public ResponseEntity<String> sendotp(@PathVariable String email){
        return otpService.sendotp(email);
    }
    @PostMapping("/api/auth/verifyOtp/{email}/{OTP}")
    public ResponseEntity<Boolean> verifyotp(@PathVariable String email,@PathVariable Integer OTP){
        return otpService.Verifyotp(email,OTP);
    }
    @PostMapping("/api/community")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<String> setCommunity(@RequestBody Community community, Authentication authentication){
        communityService.setCommunity(community, authentication.getName());
        return ResponseEntity.ok("Community Added");
    }
    @GetMapping("/api/community")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<List<Community>> getCommunity(){
        List<Community> list = communityService.getCommunity();
        return ResponseEntity.ok().body(list);
    }
    @PutMapping("/api/community/{id}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<String> updateCommunity(@PathVariable Long id, @RequestBody Community community, Authentication authentication){
        return communityService.updateCommunity(id, community, authentication.getName());
    }
    @DeleteMapping("/api/community/{id}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<String> deleteCommunity(@PathVariable Long id, Authentication authentication){
        return communityService.deleteCommunity(id, authentication.getName());
    }
    @GetMapping(value = "/api/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public SseEmitter streamNotifications() {
        return sseService.subscribe();
    }
    @PostMapping("/api/upload")
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file ,Authentication authentication) throws IOException {
            cloudinaryService.uploadImage(file,authentication);
            return ResponseEntity.ok("Profil Photo Added");
    }
    @PostMapping("/api/upload/AcdemicCalender")
    @PreAuthorize("hasRole('TNP')")
    public ResponseEntity<?> uploadCalender(@RequestParam("file") MultipartFile file){
        acdemicCalenderService.uploadCalender(file);
        return ResponseEntity.ok("Calender Uploaded");
    }
    @PostMapping("/api/auth/register/{email}")
    @PreAuthorize("hasAnyRole('TNP','CLUB_COORDINATOR','ADMIN','STUDENT')")
    public ResponseEntity<String> isAlreadyEmail(@PathVariable String email){
        return usersService.isEmailAlready(email);
    }
    @PostMapping("/api/auth/login/forgotPassword/send/{email}")
    public ResponseEntity<String> forgotpassword(@PathVariable String email){
        return usersService.forgetPassword(email);
    }
    @PostMapping("/api/auth/login/forgotPassword/verify/{OTP}")
    public ResponseEntity<String> varefiyOtp(@PathVariable Integer OTP){
        return usersService.varefiyOtp(OTP);
    }
    @PostMapping("/api/auth/login/forgotPassword/reset/{newPassword}")
    public ResponseEntity<String> Updatepassword(@PathVariable String newPassword){
        return usersService.UpdatePassword(newPassword);
    }
}

