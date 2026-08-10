package com.cognodb.graphapp.controller;

import com.cognodb.graphapp.model.Person;
import com.cognodb.graphapp.model.Skill;
import com.cognodb.graphapp.service.PersonService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller exposing Person-related endpoints.
 *
 * GET /api/persons           → list all developers
 * GET /api/persons/{id}      → get single developer
 * GET /api/persons/{id}/skills → get developer's skills (1-hop graph query)
 */
@RestController
@RequestMapping("/api/persons")
public class PersonController {

    private final PersonService personService;

    public PersonController(PersonService personService) {
        this.personService = personService;
    }

    @GetMapping
    public ResponseEntity<List<Person>> getAllPersons() {
        return ResponseEntity.ok(personService.getAllPersons());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Person> getPersonById(@PathVariable String id) {
        return ResponseEntity.ok(personService.getPersonById(id));
    }

    @GetMapping("/{id}/skills")
    public ResponseEntity<List<Skill>> getPersonSkills(@PathVariable String id) {
        return ResponseEntity.ok(personService.getSkillsByPersonId(id));
    }
}
