package com.coresync.model.dto.auth;

import com.coresync.model.entity.UserProfile;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LoginResponse {

    private String token;
    private UserInfo user;

    @Data
    @Builder
    public static class UserInfo {
        private Long id;
        private String phone;
        private UserProfile profile;
    }
}
