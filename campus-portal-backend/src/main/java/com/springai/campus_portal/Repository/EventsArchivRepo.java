package com.springai.campus_portal.Repository;

import com.springai.campus_portal.Modals.EventsArchives;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EventsArchivRepo extends JpaRepository<EventsArchives,Long> {
}
