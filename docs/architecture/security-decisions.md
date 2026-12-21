## Important Security Decisions

- **No open proxy:** Clients cannot provide arbitrary destination URLs. They can only access configured routes.
- **SSRF protection:** Block unsafe destinations, including loopback, private network and cloud metadata addresses. Revalidate resolved IP addresses and protect against DNS rebinding.
- **API keys:** Never store raw API keys in the database. Store a secure verifier/hash and show the raw key only when generated.
- **Request size:** Set a maximum request body size.
- **Timeouts: Upstream** requests must have a defined timeout.
- **Header handling:** Do not blindly forward sensitive headers such as internal authorization credentials.
- **Logging: Never** log raw API keys, passwords or other sensitive request data.