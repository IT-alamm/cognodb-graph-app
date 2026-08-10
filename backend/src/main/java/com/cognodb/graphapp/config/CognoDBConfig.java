package com.cognodb.graphapp.config;

import org.neo4j.driver.AuthTokens;
import org.neo4j.driver.Config;
import org.neo4j.driver.Driver;
import org.neo4j.driver.GraphDatabase;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.concurrent.TimeUnit;

/**
 * CognoDB connection configuration.
 *
 * CognoDB uses the openCypher query language over the Bolt protocol,
 * which is fully compatible with the official Neo4j Java Driver.
 *
 * Connection credentials are read exclusively from environment variables
 * and are NEVER committed to source control.
 */
@Configuration
public class CognoDBConfig {

    private static final Logger log = LoggerFactory.getLogger(CognoDBConfig.class);

    @Value("${cognodb.uri}")
    private String uri;

    @Value("${cognodb.username}")
    private String username;

    @Value("${cognodb.password}")
    private String password;

    /**
     * Creates the Neo4j Driver bean that connects to CognoDB via Bolt.
     *
     * @return configured Driver instance
     */
    @Bean
    public Driver neo4jDriver() {
        log.info("Connecting to CognoDB at: {}", uri.replaceAll("://.*@", "://<credentials>@"));

        Config config = Config.builder()
                .withConnectionTimeout(30, TimeUnit.SECONDS)
                .withMaxConnectionLifetime(1, TimeUnit.HOURS)
                .withMaxConnectionPoolSize(25)
                .build();

        return GraphDatabase.driver(uri, AuthTokens.basic(username, password), config);
    }

    /**
     * Global CORS configuration — allows the React frontend to communicate
     * with the Spring Boot backend during local development.
     */
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOriginPatterns("*")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .maxAge(3600);
            }
        };
    }
}
