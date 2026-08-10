package com.cognodb.graphapp.service;

import com.cognodb.graphapp.exception.ResourceNotFoundException;
import com.cognodb.graphapp.model.Person;
import com.cognodb.graphapp.model.Skill;
import com.cognodb.graphapp.repository.GraphRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PersonService {

    private final GraphRepository graphRepository;

    public PersonService(GraphRepository graphRepository) {
        this.graphRepository = graphRepository;
    }

    public List<Person> getAllPersons() {
        return graphRepository.findAllPersons();
    }

    public Person getPersonById(String personId) {
        return graphRepository.findPersonById(personId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Person not found with id: " + personId
                ));
    }

    public List<Skill> getSkillsByPersonId(String personId) {
        // Verify person exists first
        getPersonById(personId);
        return graphRepository.findSkillsByPersonId(personId);
    }
}
