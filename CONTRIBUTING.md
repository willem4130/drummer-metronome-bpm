# Contributing to Drummer Metronome BPM Tracker

## Branch Strategy

This project follows a **Git Flow** branching model optimized for multi-platform development:

### Main Branches

- **`main`** - Production-ready code. All releases are tagged here.
- **`develop`** - Integration branch for features. All completed features merge here first.

### Feature Branches

Platform-specific optimization branches:

- **`feature/ios-optimization`** - iOS-specific improvements (iPhone)
- **`feature/ipad-optimization`** - iPad-specific optimizations (larger screens, split view)
- **`feature/android-optimization`** - Android platform improvements
- **`feature/web-optimization`** - Web platform enhancements

### Workflow

```mermaid
gitGraph
    commit id: "Initial commit"
    branch develop
    checkout develop
    commit id: "Setup"

    branch feature/ios-optimization
    checkout feature/ios-optimization
    commit id: "iOS audio optimization"
    commit id: "iOS UI improvements"

    checkout develop
    merge feature/ios-optimization

    branch feature/android-optimization
    checkout feature/android-optimization
    commit id: "Android audio engine"

    checkout develop
    merge feature/android-optimization

    checkout main
    merge develop tag: "v1.0.0"
```

## Development Process

### 1. Starting New Work

```bash
# Always start from develop
git checkout develop
git pull origin develop

# Create a feature branch
git checkout -b feature/your-feature-name

# Or use existing platform branches
git checkout feature/ios-optimization
git pull origin feature/ios-optimization
```

### 2. Making Changes

```bash
# Make your changes
# Test thoroughly on target platform

# Stage and commit
git add .
git commit -m "descriptive message"

# Push to remote
git push origin feature/your-feature-name
```

### 3. Code Review & Merge

```bash
# Create PR to develop branch
gh pr create --base develop --title "Your feature title"

# After review and approval, merge to develop
# Then develop will be merged to main for releases
```

## Platform-Specific Guidelines

### iOS Development

- Work in `feature/ios-optimization`
- Test on both iPhone and iPad (use `feature/ipad-optimization` for iPad-specific work)
- Focus on:
  - Audio latency optimization
  - Core Audio integration
  - Background audio support
  - Metal rendering for visualizations

### Android Development

- Work in `feature/android-optimization`
- Test on multiple screen sizes and Android versions
- Focus on:
  - Audio latency via OpenSL ES
  - Material Design compliance
  - Battery optimization
  - Permissions handling

### Web Development

- Work in `feature/web-optimization`
- Test on Chrome, Safari, Firefox
- Focus on:
  - Web Audio API optimization
  - Progressive Web App features
  - Responsive design
  - Browser compatibility

### iPad Development

- Work in `feature/ipad-optimization`
- Focus on:
  - Split view support
  - Multitasking
  - Apple Pencil support (if applicable)
  - Larger screen real estate optimization

## Commit Message Convention

Use clear, descriptive commit messages:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `perf`: Performance improvement
- `refactor`: Code refactoring
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(ios): add background audio support
fix(android): resolve audio latency on Samsung devices
perf(web): optimize Web Audio API buffer management
refactor(metronome): simplify BPM calculation logic
```

## Testing Requirements

Before submitting a PR:

1. **Type Check**: `npm run type-check`
2. **Platform Test**: Test on target platform (iOS Simulator, Android Emulator, or Browser)
3. **Performance**: Verify no performance regressions
4. **Documentation**: Update relevant docs

## Pull Request Checklist

- [ ] Code compiles without errors
- [ ] All type checks pass
- [ ] Tested on target platform(s)
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] No merge conflicts with develop
- [ ] Performance benchmarks maintained or improved

## Release Process

1. **Feature Complete**: All features merged to `develop`
2. **Testing**: Comprehensive testing on all platforms
3. **Version Bump**: Update version in `package.json`
4. **Release Branch**: Create release branch from `develop`
5. **Final Testing**: Last round of testing
6. **Merge to Main**: Merge release branch to `main`
7. **Tag Release**: Create git tag with version number
8. **Deploy**: Build and deploy to app stores / web hosting

## Questions?

Open an issue on GitHub or contact the maintainer.
