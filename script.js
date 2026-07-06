const links = Array.from(document.querySelectorAll("nav a"));
const sections = links
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
  progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  progressText.textContent = `${Math.min(100, Math.max(0, progress))}%`;

  let active = sections[0]?.id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 150) active = section.id;
  }

  links.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${active}`);
  });
}

document.querySelectorAll(".tree-row").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tree-row").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".detail-card").forEach((card) => card.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.target)?.classList.add("active");
  });
});

document.querySelector(".tree-row")?.classList.add("active");

document.querySelectorAll(".module-column button").forEach((button) => {
  button.addEventListener("click", () => {
    const output = document.getElementById("moduleInfo");
    output.textContent = button.dataset.info;
    output.style.color = "#132033";
    output.animate(
      [
        { transform: "scale(0.98)", opacity: 0.65 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 180, easing: "ease-out" },
    );
  });
});

const quizQuestions = [
  { level: "Medium", topic: "AppModule", question: "Naya controller route active karne ke liye sabse important condition kya hai?", options: ["Controller file src/ mein ho", "Module active import graph mein connected ho", "DTO file same folder mein ho", "Route name lowercase ho"], answers: [1], explain: "NestJS file-system routing nahi karta. Controller uske module ke through active hota hai." },
  { level: "High", topic: "main.ts", question: "ValidationPipe config kaunsi responsibilities perform karta hai? Multiple select.", options: ["Unknown fields remove/ignore karna", "DTO type transformation enable karna", "Prisma tables create karna", "First validation error par stop karna"], answers: [0, 1, 3], explain: "whitelist, transform, stopAtFirstError configured hain. Prisma migration se iska relation nahi." },
  { level: "High", topic: "Auth", question: "Admin protected route conceptual order kya hai?", options: ["JwtAuthGuard -> AccessGuard -> RolesGuard -> controller", "RolesGuard -> Prisma migration -> controller", "DTO -> JwtAuthGuard -> MailProcessor", "Cookie parser -> controller only"], answers: [0], explain: "AdminController class par JwtAuthGuard, AccessGuard, RolesGuard applied hain." },
  { level: "Medium", topic: "Config", question: "Config factories ka benefit kya hai?", options: ["Raw env values grouped injectable objects ban jaate hain", "Every env automatically required ho jaata hai", "Controllers DB connect karte hain", "Feature config feature ke paas logically organize hota hai"], answers: [0, 3], explain: "registerAs factories env ko feature-specific config objects mein convert karte hain." },
  { level: "High", topic: "Database", question: "User password validation mein kaunse fields involved hain?", options: ["User.password", "UserMeta.passwordSalt", "UserMeta.passwordHash", "Otp.code"], answers: [1, 2], explain: "Raw password column nahi. Salt/hash UserMeta mein stored hain." },
  { level: "High", topic: "Module Graph", question: "System settings route inactive kyu maana gaya?", options: ["SystemModule AppModule import graph mein nahi", "PATCH unsupported hai", "Controller file missing hai", "SystemController exists but module active graph se disconnected hai"], answers: [0, 3], explain: "File present hai, par module active import graph mein nahi mila." },
  { level: "Medium", topic: "Queue", question: "Mail flow ke correct parts select karo.", options: ["MailService BullMQ job add karta hai", "MailProcessor job consume karta hai", "Redis queue backbone hai", "SMTP directly AuthController se call hota hai"], answers: [0, 1, 2], explain: "Controller direct SMTP nahi karta. Mail job queue se process hota hai." },
  { level: "High", topic: "Storage", question: "Profile image update flow mein correct statements select karo.", options: ["POST /upload pehle file save karta hai", "Profile endpoint returned filename leta hai", "Service file profile folder mein move karti hai", "Base64 DB mein store hota hai"], answers: [0, 1, 2], explain: "DB profileImage filename store/update hota hai; base64 flow present nahi." },
  { level: "Medium", topic: "Express Bridge", question: "Express router handler ka NestJS equivalent kya hai?", options: ["Controller method", "Prisma schema", "Docker service", "Migration lock"], answers: [0], explain: "Controller method route request handle karta hai." },
  { level: "High", topic: "Express Bridge", question: "Express auth middleware ke NestJS equivalents kaunse ho sakte hain? Multiple select.", options: ["Guard", "Strategy", "DTO", "Prisma enum"], answers: [0, 1], explain: "Guard route access control karta hai; Strategy token/credential validate karti hai." },
  { level: "Medium", topic: "main.ts", question: "Swagger kis condition mein setup hota hai?", options: ["Production app mode mein", "Non-production app mode mein", "Only cluster worker mein", "Only when Redis disabled ho"], answers: [1], explain: "main.ts mein `if (!utilsService.isProductionApp())` ke andar Swagger setup hai." },
  { level: "High", topic: "main.ts", question: "CORS setup mein development/non-production allowed origins kaunse include hote hain?", options: ["null", "localhost/127.0.0.1 regex", "Configured domain origins", "All domains wildcard always"], answers: [0, 1, 2], explain: "Wildcard always nahi hai. Production mein stricter configured origins." },
  { level: "Medium", topic: "main.ts", question: "Static serving ke actual sources kaunse hain?", options: ["STORAGE_DIR", "static folder", "prisma folder", "src/auth folder"], answers: [0, 1], explain: "main.ts storage dir and static folder serve karta hai." },
  { level: "High", topic: "Cluster", question: "Cluster mode mein correct behavior select karo.", options: ["Primary workers fork karta hai", "Dead worker SIGINT/SIGTERM ke alawa respawn hota hai", "CLUSTER_WORKERS default 2 hai", "Cluster mode Prisma disable karta hai"], answers: [0, 1, 2], explain: "Cluster DB disable nahi karta; app workers still bootstrap karte hain." },
  { level: "Medium", topic: "AppModule", question: "AppModule mein direct imports kaunse hain?", options: ["CommonModule", "AuthModule", "SystemModule", "PrismaModule"], answers: [0, 1, 3], explain: "SystemModule present hai but direct import list mein nahi." },
  { level: "High", topic: "AppModule", question: "MulterModule.registerAsync kis provider par depend karta hai?", options: ["StorageService", "MailService", "PrismaService", "MetricsService"], answers: [0], explain: "StorageService.defaultMulterOptions upload config deta hai." },
  { level: "Medium", topic: "AppModule", question: "Global interceptors kaunse register hue?", options: ["MetricsInterceptor conditionally", "AppCacheInterceptor", "LocalAuthGuard", "GoogleStrategy"], answers: [0, 1], explain: "APP_INTERCEPTOR providers MetricsInterceptor and AppCacheInterceptor ke liye hain." },
  { level: "High", topic: "Common", question: "CommonModule kya export karta hai?", options: ["StorageService", "UtilsService", "JwtStrategy", "AuthController"], answers: [0, 1, 2], explain: "AuthController AuthModule ka controller hai, CommonModule export nahi karta." },
  { level: "Medium", topic: "Common", question: "EnvironmentVariables class kis purpose ke liye hai?", options: ["Env validation", "DB table model", "Request body DTO", "NodeType/Environment rules"], answers: [0, 3], explain: "class-validator decorators env config validate karte hain." },
  { level: "High", topic: "Common", question: "JwtStrategy token kahan se extract kar sakta hai?", options: ["Referer-based cookie", "Authorization Bearer header", "Prisma migration file", "Pug template"], answers: [0, 1], explain: "Extractors cookie and bearer token ke liye configured hain." },
  { level: "High", topic: "AccessGuard", question: "AccessGuard ke true responsibilities select karo.", options: ["request.user missing ho to reject", "User/Admin status DB se check", "Access result cache", "JWT sign karna"], answers: [0, 1, 2], explain: "JWT sign AuthService karta hai, AccessGuard nahi." },
  { level: "Medium", topic: "RolesGuard", question: "RolesGuard ka role kya hai?", options: ["@Roles metadata read karta hai", "request.user.type compare karta hai", "Password hash generate karta hai", "Mail send karta hai"], answers: [0, 1], explain: "Reflector se roles metadata read hota hai." },
  { level: "Medium", topic: "Auth", question: "Public auth routes kaunse hain?", options: ["/auth/login", "/auth/register", "/auth/logout", "/auth/forgot-password"], answers: [0, 1, 3], explain: "Logout JWT protected hai." },
  { level: "High", topic: "Auth", question: "Register flow mein correct operations select karo.", options: ["Email OTP verify", "Optional mobile OTP verify if mobile provided", "UsersService.create", "AdminService.create"], answers: [0, 1, 2], explain: "Register user flow AdminService.create use nahi karta." },
  { level: "High", topic: "Auth", question: "LocalStrategy validation order kya hai?", options: ["UsersService first", "AdminService fallback if user null", "OtpService first", "GoogleStrategy fallback"], answers: [0, 1], explain: "Login email first user table, then admin table." },
  { level: "Medium", topic: "Auth", question: "JWT payload shape kya hai?", options: ["sub", "type", "passwordHash", "emailVerificationCode"], answers: [0, 1], explain: "Payload includes subject ID and user type." },
  { level: "High", topic: "Auth Cookies", question: "Auth cookie behavior ke correct points select karo.", options: ["Cookie name user type prefix se banta hai", "Cookie httpOnly default true", "Production sameSite strict", "Cookie always non-secure"], answers: [0, 1, 2], explain: "secure default true; non-secure always nahi." },
  { level: "Medium", topic: "Google OAuth", question: "GoogleStrategy validate mein kaunse profile values use hote hain?", options: ["email", "given_name/family_name", "picture", "sub"], answers: [0, 1, 2, 3], explain: "All selected fields Google profile JSON se used hain." },
  { level: "High", topic: "OTP", question: "OtpService send rules ke correct statements select karo.", options: ["Non-production default code use hota hai", "Production random numeric code generate hota hai", "Resend timeout enforce hota hai", "Max attempt par blocked true ho sakta hai"], answers: [0, 1, 2, 3], explain: "Ye sab OtpService rules mein present hain." },
  { level: "High", topic: "OTP", question: "Otp verify failure mein kya ho sakta hai?", options: ["retries increment", "blocked true if max retries reached", "lastCodeVerified false remains", "User row auto delete"], answers: [0, 1, 2], explain: "OTP failure user delete nahi karta." },
  { level: "Medium", topic: "OTP", question: "Actual OTP contexts kaunse hain?", options: ["Register", "ResetPassword", "AdminInvite", "Payment"], answers: [0, 1], explain: "Only register and reset_password contexts present." },
  { level: "Medium", topic: "Mail", question: "Mail templates actual files kaunse hain?", options: ["register-verification-code.pug", "reset-password-verification-code.pug", "welcome-user.pug", "invoice.pug"], answers: [0, 1], explain: "Only two mail templates scanned." },
  { level: "High", topic: "Mail", question: "MailProcessor process flow correct select karo.", options: ["Job data read karta hai", "Template object ho to Pug render karta hai", "Mail options configure karta hai", "transporter.sendMail call karta hai"], answers: [0, 1, 2, 3], explain: "All are in MailProcessor/MailService collaboration." },
  { level: "Medium", topic: "SMS", question: "SmsService ke baare mein correct kya hai?", options: ["Service present hai", "send method empty hai", "Real vendor integration present hai", "OtpService mobile transport path call kar sakta hai"], answers: [0, 1, 3], explain: "Vendor implementation present nahi." },
  { level: "High", topic: "Users", question: "UsersService.create kya karta hai?", options: ["Email duplicate check", "Mobile duplicate check if provided", "Password salt/hash if password provided", "Prisma user create with meta"], answers: [0, 1, 2, 3], explain: "Create method all these responsibilities perform karta hai." },
  { level: "Medium", topic: "Users", question: "User profile update validations kaunse hain?", options: ["Email duplicate check", "Username regex check", "Mobile duplicate check", "JWT_SECRET rotation"], answers: [0, 1, 2], explain: "JWT secret rotation profile update ka part nahi." },
  { level: "High", topic: "Users", question: "Admin user management routes kaunse admin-only hain?", options: ["GET /users", "GET /users/:userId", "PATCH /users/:userId", "POST /users/:userId/:status"], answers: [0, 1, 2, 3], explain: "All listed routes have admin role restrictions." },
  { level: "Medium", topic: "Admin", question: "AdminController class-level protection includes?", options: ["JwtAuthGuard", "AccessGuard", "RolesGuard", "Roles(UserType.Admin)"], answers: [0, 1, 2, 3], explain: "AdminController is fully admin protected." },
  { level: "High", topic: "Admin", question: "AdminService.authenticate code intent kya hai?", options: ["Current admin password re-check", "Uses validateCredentials", "Returns admin if valid", "Creates JWT token"], answers: [0, 1, 2], explain: "JWT token AuthService.login creates, authenticate route returns status success." },
  { level: "Medium", topic: "Database", question: "Prisma schema actual datasource kya hai?", options: ["PostgreSQL", "MongoDB", "Redis", "SQLite"], answers: [0], explain: "schema.prisma provider postgresql hai." },
  { level: "High", topic: "Database", question: "Actual Prisma models select karo.", options: ["User", "Admin", "Otp", "Product"], answers: [0, 1, 2], explain: "Product model present nahi." },
  { level: "Medium", topic: "Database", question: "Settings family models kaunse hain?", options: ["Setting", "SettingOption", "UserSetting", "SystemSetting"], answers: [0, 1, 2, 3], explain: "All are in schema.prisma." },
  { level: "High", topic: "PrismaService", question: "PrismaService lifecycle responsibilities select karo.", options: ["Connect on module init", "Disconnect on shutdown", "Warn slow queries over 1000ms", "Generate JWT"], answers: [0, 1, 2], explain: "JWT AuthService/JwtService handle karta hai." },
  { level: "Medium", topic: "Config", question: "Validated required env select karo.", options: ["NODE_TYPE", "DATABASE_URL", "REDIS_URI", "STORAGE_DIR"], answers: [0, 1, 2, 3], explain: "EnvironmentVariables class marks these required." },
  { level: "High", topic: "Config", question: "Consumed but not all strongly required in EnvironmentVariables class select karo.", options: ["JWT_SECRET", "SMTP_HOST", "GOOGLE_OAUTH_CLIENT_ID", "DATABASE_URL"], answers: [0, 1, 2], explain: "DATABASE_URL is strongly validated required." },
  { level: "Medium", topic: "Config", question: "storage.config.ts values include?", options: ["diskDestination", "url", "maxFileSize", "fileExtensions"], answers: [0, 1, 2, 3], explain: "All these are in storage config." },
  { level: "High", topic: "Storage", question: "StorageService defaultMulterOptions include?", options: ["diskStorage destination", "hashed filename callback", "fileSize limit", "extension fileFilter"], answers: [0, 1, 2, 3], explain: "All are configured in StorageService." },
  { level: "Medium", topic: "Upload API", question: "POST /upload route actual facts select karo.", options: ["Multipart form-data", "field name file", "JWT + AccessGuard protected", "Public unauthenticated"], answers: [0, 1, 2], explain: "Upload is protected." },
  { level: "High", topic: "Redis", question: "Redis usage in this template includes?", options: ["RedisService direct client", "BullMQ queue connection", "RedisInsight Docker port", "Prisma datasource"], answers: [0, 1, 2], explain: "Prisma datasource is PostgreSQL, not Redis." },
  { level: "Medium", topic: "Docker", question: "docker-compose.dev services include?", options: ["postgres", "redis", "pgadmin", "nestjs-app"], answers: [0, 1, 2, 3], explain: "All listed are in dev compose." },
  { level: "High", topic: "Metrics", question: "MetricsService collects/defines which metrics?", options: ["HTTP total", "HTTP duration histogram", "HTTP in-flight gauge", "Storage directory metrics"], answers: [0, 1, 2, 3], explain: "All are initialized in MetricsService." },
  { level: "Medium", topic: "Metrics", question: "Metrics server route and port logic select karo.", options: ["/metrics path", "METRICS_PORT or 8080", "Host 0.0.0.0", "Always same as app PORT"], answers: [0, 1, 2], explain: "Metrics server separate Express server hai." },
  { level: "High", topic: "DTO", question: "RegisterUserRequestDto validators include?", options: ["IsEmail", "IsStrongPassword", "IsPhoneNumber for optional mobile", "IsMongoId for userId"], answers: [0, 1, 2], explain: "UserId is not in register DTO and IsMongoId not used there." },
  { level: "Medium", topic: "DTO", question: "Pagination DTO rules select karo.", options: ["skip min 0", "take max 1000", "search required", "skip optional"], answers: [0, 1, 3], explain: "Search is optional in searchable DTO." },
  { level: "High", topic: "Express Bridge", question: "Which NestJS pieces replace manual Express route clutter?", options: ["DTO for validation", "Service for business logic", "Guard for route access", "Module for feature wiring"], answers: [0, 1, 2, 3], explain: "These layers split responsibilities that Express beginners often put in one route." },
  { level: "Medium", topic: "Swagger", question: "Swagger config includes?", options: ["App title", "Server URL", "Bearer auth", "Persist authorization option"], answers: [0, 1, 2, 3], explain: "All present in main.ts Swagger setup." },
  { level: "High", topic: "Error Handling", question: "Global error-related setup select karo.", options: ["AllExceptionsFilter", "uncaughtException logger", "unhandledRejection logger", "Prisma migrate reset on error"], answers: [0, 1, 2], explain: "Prisma reset never runs automatically on error." },
  { level: "Medium", topic: "Scripts", question: "Useful local scripts select karo.", options: ["npm run dev:db", "npm run db:init", "npm run start:dev", "npm run db:studio"], answers: [0, 1, 2, 3], explain: "All exist in package.json." },
  { level: "High", topic: "Honesty Check", question: "Things NOT fully present/active in current template select karo.", options: ["Real SMS vendor integration", "Mongo-backed app API flow", "Active SystemModule import in AppModule", "Auth login route"], answers: [0, 1, 2], explain: "Auth login exists. SMS vendor/Mongo app flow/SystemModule active import do not." },
  { level: "Medium", topic: "Learning", question: "For adding a new feature module, safest pattern select karo.", options: ["Create module/controller/service/dto", "Add Prisma model if DB needed", "Import module into active graph", "Put all logic in main.ts"], answers: [0, 1, 2], explain: "main.ts is app bootstrap, not feature business logic." },
];

function renderQuiz() {
  const root = document.getElementById("quizRoot");
  if (!root) return;

  root.innerHTML = quizQuestions
    .map(
      (q, index) => `
        <article class="quiz-card" data-question="${index}">
          <div class="quiz-meta">
            <span>${q.topic}</span>
            <span>Difficulty: ${q.level} | ${q.answers.length > 1 ? "Multiple answers" : "Single answer"}</span>
          </div>
          <h3>${index + 1}. ${q.question}</h3>
          <div class="options">
            ${q.options
              .map(
                (option, optionIndex) => `
                  <button class="option" data-option="${optionIndex}">
                    ${String.fromCharCode(65 + optionIndex)}. ${option}
                  </button>
                `,
              )
              .join("")}
          </div>
          <button class="check-answer" data-check-answer>Check answer</button>
          <div class="explain">${q.explain}</div>
        </article>
      `,
    )
    .join("");
}

renderQuiz();

document.addEventListener("click", (event) => {
  const option = event.target.closest(".option");
  if (!option) return;

  const card = option.closest(".quiz-card");
  if (card.dataset.checked === "true") return;
  option.classList.toggle("selected");
});

document.addEventListener("click", (event) => {
  const checkButton = event.target.closest("[data-check-answer]");
  if (!checkButton) return;

  const card = checkButton.closest(".quiz-card");
  const question = quizQuestions[Number(card.dataset.question)];
  const selected = Array.from(card.querySelectorAll(".option.selected")).map((item) =>
    Number(item.dataset.option),
  );
  const options = Array.from(card.querySelectorAll(".option"));
  const correct = question.answers;

  options.forEach((item) => {
    item.disabled = true;
    const optionIndex = Number(item.dataset.option);
    if (correct.includes(optionIndex)) item.classList.add("correct");
    if (selected.includes(optionIndex) && !correct.includes(optionIndex)) item.classList.add("wrong");
  });

  card.dataset.checked = "true";
  checkButton.disabled = true;
  checkButton.textContent = arraysEqual(selected.sort(), correct.slice().sort())
    ? "Correct"
    : "Review answer";
  card.querySelector(".explain")?.classList.add("show");
});

function arraysEqual(a, b) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document
  .querySelectorAll(".chapter, .pipe-card, .step, .atlas-group, .file-cards article")
  .forEach((item) => revealObserver.observe(item));

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();
