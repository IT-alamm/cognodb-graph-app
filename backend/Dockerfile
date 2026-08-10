FROM eclipse-temurin:17-jdk

WORKDIR /app

# Copy the built jar file
COPY target/*.jar app.jar

# Expose port 8081 since we updated application.properties to use 8081
EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
