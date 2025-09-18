# Changelog

All notable changes to the Verifik.io Python SDK will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-01-15

### Added
- Enhanced CrewAI integration (`verifikio/integrations/crewai.py`)
- Enhanced LangChain integration (`verifikio/integrations/langchain.py`)
- Optional dependencies: `pip install verifikio-sdk[crewai]`, `pip install verifikio-sdk[langchain]`, `pip install verifikio-sdk[all]`
- Example code and updated docs on SDK page
- Comprehensive unit tests for both integrations (24 tests total)

### Fixed
- Robust error handling and type hints for new integrations

### Notes
- No changes to core SDK behavior unless integrations are explicitly used
- Python 3.7+ compatibility maintained
- Zero external dependencies for core SDK

## [1.0.0] - 2025-01-14

### Added
- Initial release of Verifik.io Python SDK
- Core client implementation with comprehensive API coverage
- Authentication with secure API key format validation
- Error handling with custom exception classes
- Parameter validation with helpful error messages
- Context manager support for automatic resource cleanup
- Comprehensive unit tests with pytest
- Type hints and documentation
- PyPI-ready packaging configuration
- MIT license for open source use