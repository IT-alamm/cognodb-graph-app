package com.cognodb.graphapp.exception;

/**
 * Thrown when a requested graph node (Person, Project, etc.) is not found.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
