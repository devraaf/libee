package br.edu.fatec.libee.backend.dto.request;

import br.edu.fatec.libee.backend.enums.AffiliationType;
import br.edu.fatec.libee.backend.enums.UserProfile;
import jakarta.validation.constraints.*;

public record RegisterLibrarianRequest(
        @NotBlank @Size(max = 255) String name,
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank @Size(min = 8, max = 72) String password,
        @Pattern(regexp = "^[1-9]{2}(9[0-9]{8}|[2-5][0-9]{7})$",
                message = "Telefone inválido. Informe só dígitos, com DDD.") String phone,
        UserProfile profile,
        @NotNull AffiliationType affiliationType
) {
}
