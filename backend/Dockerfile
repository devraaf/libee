# build com Maven 
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn -B package -DskipTests

# imagem final, só com o JRE
FROM eclipse-temurin:25-jre
WORKDIR /app

RUN useradd --system --no-create-home libee
USER libee

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]