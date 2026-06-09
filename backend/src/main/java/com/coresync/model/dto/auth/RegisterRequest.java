package com.coresync.model.dto.auth;

import com.coresync.model.entity.UserProfile.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class RegisterRequest {

    @NotBlank(message = "手机号不能为空")
    @Size(min = 11, max = 20, message = "手机号长度应为 11-20 位")
    private String phone;

    @NotBlank(message = "密码不能为空")
    @Size(min = 6, max = 100, message = "密码长度应为 6-100 个字符")
    private String password;

    @NotNull(message = "性别不能为空")
    private Gender gender;

    @NotNull(message = "年龄不能为空")
    @Min(value = 10, message = "年龄不能小于 10 岁")
    @Max(value = 120, message = "年龄不能大于 120 岁")
    private Integer age;

    @NotNull(message = "身高不能为空")
    @DecimalMin(value = "50.0", message = "身高不能小于 50cm")
    @DecimalMax(value = "250.0", message = "身高不能大于 250cm")
    private BigDecimal heightCm;

    @NotNull(message = "体重不能为空")
    @DecimalMin(value = "20.0", message = "体重不能小于 20kg")
    @DecimalMax(value = "300.0", message = "体重不能大于 300kg")
    private BigDecimal weightKg;

    @NotNull(message = "运动水平不能为空")
    private ActivityLevel activityLevel;

    @NotNull(message = "健身目标不能为空")
    private FitnessGoal goal;
}
