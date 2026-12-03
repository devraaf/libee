package br.edu.fatec.libee.backend.service;

import br.edu.fatec.libee.backend.dto.request.RegisterLibrarianRequest;
import br.edu.fatec.libee.backend.dto.request.RegisterReaderRequest;
import br.edu.fatec.libee.backend.dto.request.UpdateCollaboratorRequest;
import br.edu.fatec.libee.backend.dto.response.UserResponse;
import br.edu.fatec.libee.backend.entity.Course;
import br.edu.fatec.libee.backend.entity.Student;
import br.edu.fatec.libee.backend.entity.User;
import br.edu.fatec.libee.backend.enums.AffiliationType;
import br.edu.fatec.libee.backend.enums.UserProfile;
import br.edu.fatec.libee.backend.exception.InvalidFieldException;
import br.edu.fatec.libee.backend.exception.ResourceAlreadyExistsException;
import br.edu.fatec.libee.backend.exception.ResourceNotFoundException;
import br.edu.fatec.libee.backend.repository.CourseRepository;
import br.edu.fatec.libee.backend.repository.StudentRepository;
import br.edu.fatec.libee.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UserResponse> listCollaborators() {
        List<UserProfile> staffProfiles = List.of(
                UserProfile.ADMINISTRATOR,
                UserProfile.LIBRARIAN
        );
        return userRepository.findByProfileInOrderByNameAsc(staffProfiles)
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse createReader(RegisterReaderRequest request) {
        boolean isStudent = request.affiliationType() == AffiliationType.STUDENT;

        if (isStudent && request.courseId() == null) {
            throw new InvalidFieldException("courseId", "O curso é obrigatório para alunos.");
        }
        if (!isStudent && request.courseId() != null) {
            throw new InvalidFieldException("courseId", "O curso só deve ser informado para alunos.");
        }

        Course course = null;
        if (isStudent) {
            course = courseRepository.findById(request.courseId())
                    .orElseThrow(() -> new ResourceNotFoundException("Curso não encontrado."));
        }

        User user = saveUser(request.name(), request.email(), request.password(), request.phone(), request.affiliationType(), UserProfile.READER);

        if (isStudent) {
            Student student = new Student();
            student.setUser(user);
            student.setCourse(course);
            studentRepository.save(student);
        }

        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse createLibrarian(RegisterLibrarianRequest request) {
        if (request.affiliationType() == AffiliationType.STUDENT) {
            throw new InvalidFieldException("affiliationType",
                    "O colaborador não pode ter vínculo de aluno.");
        }
        UserProfile profile = request.profile() == null
                ? UserProfile.LIBRARIAN
                : request.profile();
        if (profile == UserProfile.READER) {
            throw new InvalidFieldException("profile",
                    "O perfil do colaborador deve ser ADMINISTRATOR ou LIBRARIAN.");
        }
        User user = saveUser(request.name(), request.email(), request.password(),
                request.phone(), request.affiliationType(), profile);
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse updateCollaborator(Integer id, UpdateCollaboratorRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador não encontrado."));

        if (user.getProfile() != UserProfile.ADMINISTRATOR && user.getProfile() != UserProfile.LIBRARIAN) {
            throw new InvalidFieldException("id", "O usuário informado não é um colaborador.");
        }

        if (request.affiliationType() == AffiliationType.STUDENT) {
            throw new InvalidFieldException("affiliationType",
                    "O colaborador não pode ter vínculo de aluno.");
        }

        if (request.profile() == UserProfile.READER) {
            throw new InvalidFieldException("profile",
                    "O perfil do colaborador deve ser ADMINISTRATOR ou LIBRARIAN.");
        }

        String normalizedEmail = request.email().toLowerCase(Locale.ROOT);
        userRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResourceAlreadyExistsException("Já existe um usuário com este e-mail.");
                });

        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(request.phone());
        user.setProfile(request.profile());
        user.setAffiliationType(request.affiliationType());

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteCollaborator(Integer id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Colaborador não encontrado."));

        if (user.getProfile() != UserProfile.ADMINISTRATOR && user.getProfile() != UserProfile.LIBRARIAN) {
            throw new InvalidFieldException("id", "O usuário informado não é um colaborador.");
        }

        userRepository.delete(user);
    }

    private User saveUser(String name, String email, String password, String phone,
                          AffiliationType affiliationType, UserProfile profile) {
        String normalizedEmail = email.toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResourceAlreadyExistsException("Já existe um usuário com este e-mail.");
        }

        User user = new User();
        user.setName(name.trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setAffiliationType(affiliationType);
        user.setProfile(profile);
        return userRepository.save(user);
    }
}